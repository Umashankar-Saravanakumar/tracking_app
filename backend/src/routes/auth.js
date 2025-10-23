const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const database = require('../database/database');
const { authenticateToken, generateTokens } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().isLength({ min: 1 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { email, password, name } = req.body;

        // Check if user already exists
        const existingUser = await database.get(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser) {
            return res.status(409).json({ error: 'User already exists' });
        }

        // Hash password
        const saltRounds = 12;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user
        const userUuid = uuidv4();
        const result = await database.run(
            'INSERT INTO users (uuid, email, password_hash, name) VALUES (?, ?, ?, ?)',
            [userUuid, email, passwordHash, name]
        );

        // Create default categories for the user
        const defaultCategories = [
            { name: 'Work', color: '#EF4444', icon: 'briefcase' },
            { name: 'Exercise', color: '#10B981', icon: 'dumbbell' },
            { name: 'Study', color: '#8B5CF6', icon: 'book' },
            { name: 'Leisure', color: '#F59E0B', icon: 'coffee' },
            { name: 'Sleep', color: '#6366F1', icon: 'moon' },
            { name: 'Meals', color: '#EC4899', icon: 'utensils' }
        ];

        for (const category of defaultCategories) {
            await database.run(
                'INSERT INTO categories (uuid, user_id, name, color, icon) VALUES (?, ?, ?, ?, ?)',
                [uuidv4(), result.id, category.name, category.color, category.icon]
            );
        }

        // Generate tokens
        const tokens = generateTokens(userUuid);

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                uuid: userUuid,
                email,
                name
            },
            ...tokens
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { email, password } = req.body;

        // Find user
        const user = await database.get(
            'SELECT id, uuid, email, name, password_hash FROM users WHERE email = ?',
            [email]
        );

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate tokens
        const tokens = generateTokens(user.uuid);

        res.json({
            message: 'Login successful',
            user: {
                uuid: user.uuid,
                email: user.email,
                name: user.name
            },
            ...tokens
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
    try {
        res.json({
            user: {
                uuid: req.user.uuid,
                email: req.user.email,
                name: req.user.name
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user info' });
    }
});

// Update user profile
router.put('/profile', authenticateToken, [
    body('name').optional().trim().isLength({ min: 1 }),
    body('email').optional().isEmail().normalizeEmail()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const { name, email } = req.body;
        const updates = {};
        const params = [];

        if (name) {
            updates.name = name;
            params.push(name);
        }

        if (email) {
            // Check if email is already taken
            const existingUser = await database.get(
                'SELECT id FROM users WHERE email = ? AND uuid != ?',
                [email, req.user.uuid]
            );

            if (existingUser) {
                return res.status(409).json({ error: 'Email already taken' });
            }

            updates.email = email;
            params.push(email);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        params.push(req.user.uuid);

        await database.run(
            `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE uuid = ?`,
            params
        );

        // Get updated user
        const updatedUser = await database.get(
            'SELECT uuid, email, name FROM users WHERE uuid = ?',
            [req.user.uuid]
        );

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

module.exports = router;
