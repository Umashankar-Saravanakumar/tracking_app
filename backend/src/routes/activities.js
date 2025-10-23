const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { body, query, validationResult } = require('express-validator');

const database = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all activities for user
router.get('/', [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('category_id').optional().isInt(),
    query('date_from').optional().isISO8601(),
    query('date_to').optional().isISO8601(),
    query('is_active').optional().isBoolean()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE a.user_id = ?';
        let params = [req.user.id];

        // Add filters
        if (req.query.category_id) {
            whereClause += ' AND a.category_id = ?';
            params.push(req.query.category_id);
        }

        if (req.query.date_from) {
            whereClause += ' AND a.start_time >= ?';
            params.push(req.query.date_from);
        }

        if (req.query.date_to) {
            whereClause += ' AND a.start_time <= ?';
            params.push(req.query.date_to);
        }

        if (req.query.is_active !== undefined) {
            whereClause += ' AND a.is_active = ?';
            params.push(req.query.is_active === 'true' ? 1 : 0);
        }

        const activities = await database.all(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            ${whereClause}
            ORDER BY a.start_time DESC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);

        // Get total count
        const countResult = await database.get(`
            SELECT COUNT(*) as total
            FROM activities a
            ${whereClause}
        `, params);

        res.json({
            activities,
            pagination: {
                page,
                limit,
                total: countResult.total,
                pages: Math.ceil(countResult.total / limit)
            }
        });

    } catch (error) {
        console.error('Get activities error:', error);
        res.status(500).json({ error: 'Failed to get activities' });
    }
});

// Get single activity
router.get('/:uuid', async (req, res) => {
    try {
        const activity = await database.get(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.uuid = ? AND a.user_id = ?
        `, [req.params.uuid, req.user.id]);

        if (!activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        res.json({ activity });

    } catch (error) {
        console.error('Get activity error:', error);
        res.status(500).json({ error: 'Failed to get activity' });
    }
});

// Create new activity
router.post('/', [
    body('title').trim().isLength({ min: 1, max: 255 }),
    body('description').optional().trim().isLength({ max: 1000 }),
    body('category_id').isInt(),
    body('start_time').optional().isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { title, description, category_id, start_time } = req.body;

        // Verify category belongs to user
        const category = await database.get(
            'SELECT id FROM categories WHERE id = ? AND user_id = ?',
            [category_id, req.user.id]
        );

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if user has an active activity
        const activeActivity = await database.get(
            'SELECT uuid FROM activities WHERE user_id = ? AND is_active = 1',
            [req.user.id]
        );

        if (activeActivity) {
            return res.status(409).json({ 
                error: 'You have an active activity. Please stop it first.',
                activeActivity: activeActivity.uuid
            });
        }

        const activityUuid = uuidv4();
        const activityStartTime = start_time || new Date().toISOString();

        await database.run(`
            INSERT INTO activities (uuid, user_id, category_id, title, description, start_time, is_active)
            VALUES (?, ?, ?, ?, ?, ?, 1)
        `, [activityUuid, req.user.id, category_id, title, description || null, activityStartTime]);

        // Get the created activity with category info
        const newActivity = await database.get(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.uuid = ?
        `, [activityUuid]);

        res.status(201).json({
            message: 'Activity started successfully',
            activity: newActivity
        });

    } catch (error) {
        console.error('Create activity error:', error);
        res.status(500).json({ error: 'Failed to create activity' });
    }
});

// Stop/Complete activity
router.put('/:uuid/stop', [
    body('end_time').optional().isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { end_time } = req.body;
        const endTime = end_time || new Date().toISOString();

        // Get the activity
        const activity = await database.get(
            'SELECT id, start_time, is_active FROM activities WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (!activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        if (!activity.is_active) {
            return res.status(400).json({ error: 'Activity is already stopped' });
        }

        // Calculate duration in seconds
        const startTime = new Date(activity.start_time);
        const endTimeDate = new Date(endTime);
        const duration = Math.floor((endTimeDate - startTime) / 1000);

        await database.run(`
            UPDATE activities 
            SET end_time = ?, duration = ?, is_active = 0, updated_at = CURRENT_TIMESTAMP
            WHERE uuid = ? AND user_id = ?
        `, [endTime, duration, req.params.uuid, req.user.id]);

        // Get updated activity
        const updatedActivity = await database.get(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.uuid = ?
        `, [req.params.uuid]);

        res.json({
            message: 'Activity stopped successfully',
            activity: updatedActivity
        });

    } catch (error) {
        console.error('Stop activity error:', error);
        res.status(500).json({ error: 'Failed to stop activity' });
    }
});

// Update activity
router.put('/:uuid', [
    body('title').optional().trim().isLength({ min: 1, max: 255 }),
    body('description').optional().trim().isLength({ max: 1000 }),
    body('category_id').optional().isInt(),
    body('start_time').optional().isISO8601(),
    body('end_time').optional().isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { title, description, category_id, start_time, end_time } = req.body;

        // Check if activity exists and belongs to user
        const activity = await database.get(
            'SELECT id, is_active FROM activities WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (!activity) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        // If updating category, verify it belongs to user
        if (category_id) {
            const category = await database.get(
                'SELECT id FROM categories WHERE id = ? AND user_id = ?',
                [category_id, req.user.id]
            );

            if (!category) {
                return res.status(404).json({ error: 'Category not found' });
            }
        }

        const updates = {};
        const params = [];

        if (title) {
            updates.title = title;
            params.push(title);
        }

        if (description !== undefined) {
            updates.description = description;
            params.push(description);
        }

        if (category_id) {
            updates.category_id = category_id;
            params.push(category_id);
        }

        if (start_time) {
            updates.start_time = start_time;
            params.push(start_time);
        }

        if (end_time) {
            updates.end_time = end_time;
            params.push(end_time);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        // Recalculate duration if times are updated
        if (start_time || end_time) {
            const currentActivity = await database.get(
                'SELECT start_time, end_time FROM activities WHERE uuid = ?',
                [req.params.uuid]
            );

            const newStartTime = start_time || currentActivity.start_time;
            const newEndTime = end_time || currentActivity.end_time;

            if (newStartTime && newEndTime) {
                const duration = Math.floor((new Date(newEndTime) - new Date(newStartTime)) / 1000);
                updates.duration = duration;
                params.push(duration);
            }
        }

        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        params.push(req.params.uuid, req.user.id);

        await database.run(`
            UPDATE activities 
            SET ${setClause}, updated_at = CURRENT_TIMESTAMP
            WHERE uuid = ? AND user_id = ?
        `, params);

        // Get updated activity
        const updatedActivity = await database.get(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.uuid = ?
        `, [req.params.uuid]);

        res.json({
            message: 'Activity updated successfully',
            activity: updatedActivity
        });

    } catch (error) {
        console.error('Update activity error:', error);
        res.status(500).json({ error: 'Failed to update activity' });
    }
});

// Delete activity
router.delete('/:uuid', async (req, res) => {
    try {
        const result = await database.run(
            'DELETE FROM activities WHERE uuid = ? AND user_id = ?',
            [req.params.uuid, req.user.id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Activity not found' });
        }

        res.json({ message: 'Activity deleted successfully' });

    } catch (error) {
        console.error('Delete activity error:', error);
        res.status(500).json({ error: 'Failed to delete activity' });
    }
});

// Get current active activity
router.get('/active/current', async (req, res) => {
    try {
        const activity = await database.get(`
            SELECT 
                a.uuid,
                a.title,
                a.description,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                a.created_at,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.user_id = ? AND a.is_active = 1
        `, [req.user.id]);

        res.json({ activity: activity || null });

    } catch (error) {
        console.error('Get active activity error:', error);
        res.status(500).json({ error: 'Failed to get active activity' });
    }
});

module.exports = router;
