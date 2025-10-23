const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const database = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all categories for user
router.get('/', async (req, res) => {
    try {
        const categories = await database.all(`
            SELECT uuid, name, color, icon, created_at
            FROM categories
            WHERE user_id = ?
            ORDER BY name ASC
        `, [req.user.id]);

        res.json({ categories });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to get categories' });
    }
});

// Get single category
router.get('/:uuid', async (req, res) => {
    try {
        const category = await database.get(`
            SELECT uuid, name, color, icon, created_at
            FROM categories
            WHERE uuid = ? AND user_id = ?
        `, [req.params.uuid, req.user.id]);

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Get activity count for this category
        const activityCount = await database.get(`
            SELECT COUNT(*) as count
            FROM activities
            WHERE category_id = (SELECT id FROM categories WHERE uuid = ?)
        `, [req.params.uuid]);

        res.json({ 
            category: {
                ...category,
                activity_count: activityCount.count
            }
        });

    } catch (error) {
        console.error('Get category error:', error);
        res.status(500).json({ error: 'Failed to get category' });
    }
});

// Create new category
router.post('/', [
    body('name').trim().isLength({ min: 1, max: 100 }),
    body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
    body('icon').optional().trim().isLength({ min: 1, max: 50 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { name, color = '#3B82F6', icon = 'activity' } = req.body;

        // Check if category name already exists for this user
        const existingCategory = await database.get(
            'SELECT id FROM categories WHERE name = ? AND user_id = ?',
            [name, req.user.id]
        );

        if (existingCategory) {
            return res.status(409).json({ error: 'Category name already exists' });
        }

        const categoryUuid = uuidv4();

        await database.run(`
            INSERT INTO categories (uuid, user_id, name, color, icon)
            VALUES (?, ?, ?, ?, ?)
        `, [categoryUuid, req.user.id, name, color, icon]);

        const newCategory = await database.get(`
            SELECT uuid, name, color, icon, created_at
            FROM categories
            WHERE uuid = ?
        `, [categoryUuid]);

        res.status(201).json({
            message: 'Category created successfully',
            category: newCategory
        });

    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
});

// Update category
router.put('/:uuid', [
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
    body('icon').optional().trim().isLength({ min: 1, max: 50 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { name, color, icon } = req.body;

        // Check if category exists and belongs to user
        const category = await database.get(
            'SELECT id FROM categories WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if new name already exists for this user (if name is being updated)
        if (name) {
            const existingCategory = await database.get(
                'SELECT id FROM categories WHERE name = ? AND user_id = ? AND uuid != ?',
                [name, req.user.id, req.params.uuid]
            );

            if (existingCategory) {
                return res.status(409).json({ error: 'Category name already exists' });
            }
        }

        const updates = {};
        const params = [];

        if (name) {
            updates.name = name;
            params.push(name);
        }

        if (color) {
            updates.color = color;
            params.push(color);
        }

        if (icon) {
            updates.icon = icon;
            params.push(icon);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        params.push(req.params.uuid, req.user.id);

        await database.run(`
            UPDATE categories 
            SET ${setClause}
            WHERE uuid = ? AND user_id = ?
        `, params);

        // Get updated category
        const updatedCategory = await database.get(`
            SELECT uuid, name, color, icon, created_at
            FROM categories
            WHERE uuid = ?
        `, [req.params.uuid]);

        res.json({
            message: 'Category updated successfully',
            category: updatedCategory
        });

    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
});

// Delete category
router.delete('/:uuid', async (req, res) => {
    try {
        // Check if category exists and belongs to user
        const category = await database.get(
            'SELECT id FROM categories WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if category has activities
        const activityCount = await database.get(
            'SELECT COUNT(*) as count FROM activities WHERE category_id = ?',
            [category.id]
        );

        if (activityCount.count > 0) {
            return res.status(409).json({ 
                error: 'Cannot delete category with existing activities',
                activity_count: activityCount.count
            });
        }

        const result = await database.run(
            'DELETE FROM categories WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ message: 'Category deleted successfully' });

    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
});

// Get category statistics
router.get('/:uuid/stats', async (req, res) => {
    try {
        const category = await database.get(
            'SELECT id FROM categories WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Get basic stats
        const stats = await database.get(`
            SELECT 
                COUNT(*) as total_activities,
                COALESCE(SUM(duration), 0) as total_duration,
                COALESCE(AVG(duration), 0) as avg_duration,
                MIN(start_time) as first_activity,
                MAX(start_time) as last_activity
            FROM activities
            WHERE category_id = ? AND end_time IS NOT NULL
        `, [category.id]);

        // Get this week's stats
        const weekStats = await database.get(`
            SELECT 
                COUNT(*) as activities_this_week,
                COALESCE(SUM(duration), 0) as duration_this_week
            FROM activities
            WHERE category_id = ? 
                AND end_time IS NOT NULL
                AND start_time >= date('now', '-7 days')
        `, [category.id]);

        // Get today's stats
        const todayStats = await database.get(`
            SELECT 
                COUNT(*) as activities_today,
                COALESCE(SUM(duration), 0) as duration_today
            FROM activities
            WHERE category_id = ? 
                AND end_time IS NOT NULL
                AND date(start_time) = date('now')
        `, [category.id]);

        res.json({
            stats: {
                ...stats,
                ...weekStats,
                ...todayStats
            }
        });

    } catch (error) {
        console.error('Get category stats error:', error);
        res.status(500).json({ error: 'Failed to get category statistics' });
    }
});

module.exports = router;
