const express = require('express');
const { query, validationResult } = require('express-validator');

const database = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get dashboard overview
router.get('/dashboard', async (req, res) => {
    try {
        // Today's stats
        const todayStats = await database.get(`
            SELECT 
                COUNT(*) as activities_today,
                COALESCE(SUM(duration), 0) as total_duration_today,
                COUNT(CASE WHEN is_active = 1 THEN 1 END) as active_activities
            FROM activities
            WHERE user_id = ? AND date(start_time) = date('now')
        `, [req.user.id]);

        // This week's stats
        const weekStats = await database.get(`
            SELECT 
                COUNT(*) as activities_this_week,
                COALESCE(SUM(duration), 0) as total_duration_week
            FROM activities
            WHERE user_id = ? 
                AND start_time >= date('now', '-7 days')
                AND end_time IS NOT NULL
        `, [req.user.id]);

        // This month's stats
        const monthStats = await database.get(`
            SELECT 
                COUNT(*) as activities_this_month,
                COALESCE(SUM(duration), 0) as total_duration_month
            FROM activities
            WHERE user_id = ? 
                AND start_time >= date('now', 'start of month')
                AND end_time IS NOT NULL
        `, [req.user.id]);

        // Top categories this week
        const topCategories = await database.all(`
            SELECT 
                c.name,
                c.color,
                c.icon,
                COUNT(*) as activity_count,
                COALESCE(SUM(a.duration), 0) as total_duration
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.user_id = ? 
                AND a.start_time >= date('now', '-7 days')
                AND a.end_time IS NOT NULL
            GROUP BY c.id, c.name, c.color, c.icon
            ORDER BY total_duration DESC
            LIMIT 5
        `, [req.user.id]);

        // Recent activities
        const recentActivities = await database.all(`
            SELECT 
                a.uuid,
                a.title,
                a.start_time,
                a.end_time,
                a.duration,
                a.is_active,
                c.name as category_name,
                c.color as category_color,
                c.icon as category_icon
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.user_id = ?
            ORDER BY a.start_time DESC
            LIMIT 10
        `, [req.user.id]);

        res.json({
            today: todayStats,
            week: weekStats,
            month: monthStats,
            top_categories: topCategories,
            recent_activities: recentActivities
        });

    } catch (error) {
        console.error('Dashboard analytics error:', error);
        res.status(500).json({ error: 'Failed to get dashboard analytics' });
    }
});

// Get time series data
router.get('/timeseries', [
    query('period').isIn(['day', 'week', 'month']),
    query('days').optional().isInt({ min: 1, max: 365 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const period = req.query.period;
        const days = parseInt(req.query.days) || 30;

        let groupBy, dateFormat;
        switch (period) {
            case 'day':
                groupBy = "date(start_time)";
                dateFormat = "date(start_time)";
                break;
            case 'week':
                groupBy = "strftime('%Y-%W', start_time)";
                dateFormat = "strftime('%Y-%W', start_time)";
                break;
            case 'month':
                groupBy = "strftime('%Y-%m', start_time)";
                dateFormat = "strftime('%Y-%m', start_time)";
                break;
        }

        const timeSeriesData = await database.all(`
            SELECT 
                ${dateFormat} as period,
                COUNT(*) as activity_count,
                COALESCE(SUM(duration), 0) as total_duration,
                COUNT(DISTINCT category_id) as unique_categories
            FROM activities
            WHERE user_id = ? 
                AND start_time >= date('now', '-${days} days')
                AND end_time IS NOT NULL
            GROUP BY ${groupBy}
            ORDER BY period ASC
        `, [req.user.id]);

        res.json({ timeseries: timeSeriesData });

    } catch (error) {
        console.error('Time series analytics error:', error);
        res.status(500).json({ error: 'Failed to get time series data' });
    }
});

// Get category breakdown
router.get('/categories', [
    query('period').optional().isIn(['today', 'week', 'month', 'all']),
    query('date_from').optional().isISO8601(),
    query('date_to').optional().isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const period = req.query.period || 'all';
        let whereClause = 'WHERE a.user_id = ? AND a.end_time IS NOT NULL';
        let params = [req.user.id];

        // Add time filters
        switch (period) {
            case 'today':
                whereClause += ' AND date(a.start_time) = date("now")';
                break;
            case 'week':
                whereClause += ' AND a.start_time >= date("now", "-7 days")';
                break;
            case 'month':
                whereClause += ' AND a.start_time >= date("now", "start of month")';
                break;
        }

        if (req.query.date_from) {
            whereClause += ' AND a.start_time >= ?';
            params.push(req.query.date_from);
        }

        if (req.query.date_to) {
            whereClause += ' AND a.start_time <= ?';
            params.push(req.query.date_to);
        }

        const categoryBreakdown = await database.all(`
            SELECT 
                c.uuid,
                c.name,
                c.color,
                c.icon,
                COUNT(*) as activity_count,
                COALESCE(SUM(a.duration), 0) as total_duration,
                COALESCE(AVG(a.duration), 0) as avg_duration,
                MIN(a.start_time) as first_activity,
                MAX(a.start_time) as last_activity
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            ${whereClause}
            GROUP BY c.id, c.uuid, c.name, c.color, c.icon
            ORDER BY total_duration DESC
        `, params);

        // Calculate percentages
        const totalDuration = categoryBreakdown.reduce((sum, cat) => sum + cat.total_duration, 0);
        const categoriesWithPercentage = categoryBreakdown.map(cat => ({
            ...cat,
            percentage: totalDuration > 0 ? (cat.total_duration / totalDuration * 100).toFixed(1) : 0
        }));

        res.json({ 
            categories: categoriesWithPercentage,
            total_duration: totalDuration,
            period
        });

    } catch (error) {
        console.error('Category analytics error:', error);
        res.status(500).json({ error: 'Failed to get category analytics' });
    }
});

// Get productivity insights
router.get('/insights', async (req, res) => {
    try {
        // Most productive day of week
        const productiveDays = await database.all(`
            SELECT 
                CASE strftime('%w', start_time)
                    WHEN '0' THEN 'Sunday'
                    WHEN '1' THEN 'Monday'
                    WHEN '2' THEN 'Tuesday'
                    WHEN '3' THEN 'Wednesday'
                    WHEN '4' THEN 'Thursday'
                    WHEN '5' THEN 'Friday'
                    WHEN '6' THEN 'Saturday'
                END as day_of_week,
                COUNT(*) as activity_count,
                COALESCE(SUM(duration), 0) as total_duration
            FROM activities
            WHERE user_id = ? 
                AND end_time IS NOT NULL
                AND start_time >= date('now', '-30 days')
            GROUP BY strftime('%w', start_time)
            ORDER BY total_duration DESC
        `, [req.user.id]);

        // Most productive hours
        const productiveHours = await database.all(`
            SELECT 
                strftime('%H', start_time) as hour,
                COUNT(*) as activity_count,
                COALESCE(SUM(duration), 0) as total_duration
            FROM activities
            WHERE user_id = ? 
                AND end_time IS NOT NULL
                AND start_time >= date('now', '-30 days')
            GROUP BY strftime('%H', start_time)
            ORDER BY total_duration DESC
            LIMIT 5
        `, [req.user.id]);

        // Longest activities
        const longestActivities = await database.all(`
            SELECT 
                a.title,
                a.duration,
                a.start_time,
                c.name as category_name,
                c.color as category_color
            FROM activities a
            JOIN categories c ON a.category_id = c.id
            WHERE a.user_id = ? AND a.end_time IS NOT NULL
            ORDER BY a.duration DESC
            LIMIT 10
        `, [req.user.id]);

        // Activity streaks (consecutive days with activities)
        const streakData = await database.all(`
            SELECT DISTINCT date(start_time) as activity_date
            FROM activities
            WHERE user_id = ? AND start_time >= date('now', '-30 days')
            ORDER BY activity_date DESC
        `, [req.user.id]);

        // Calculate current streak
        let currentStreak = 0;
        let maxStreak = 0;
        let tempStreak = 0;
        
        if (streakData.length > 0) {
            const today = new Date().toISOString().split('T')[0];
            const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
            
            // Check if today or yesterday has activity
            if (streakData[0].activity_date === today || streakData[0].activity_date === yesterday) {
                for (let i = 0; i < streakData.length; i++) {
                    const currentDate = new Date(streakData[i].activity_date);
                    const expectedDate = new Date(Date.now() - (i * 86400000));
                    expectedDate.setHours(0, 0, 0, 0);
                    currentDate.setHours(0, 0, 0, 0);
                    
                    if (currentDate.getTime() === expectedDate.getTime()) {
                        currentStreak++;
                        tempStreak++;
                        maxStreak = Math.max(maxStreak, tempStreak);
                    } else {
                        break;
                    }
                }
            }
        }

        res.json({
            productive_days: productiveDays,
            productive_hours: productiveHours,
            longest_activities: longestActivities,
            streaks: {
                current_streak: currentStreak,
                max_streak: maxStreak
            }
        });

    } catch (error) {
        console.error('Insights analytics error:', error);
        res.status(500).json({ error: 'Failed to get productivity insights' });
    }
});

// Export data
router.get('/export', [
    query('format').optional().isIn(['json', 'csv']),
    query('date_from').optional().isISO8601(),
    query('date_to').optional().isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors.array() 
            });
        }

        const format = req.query.format || 'json';
        let whereClause = 'WHERE a.user_id = ?';
        let params = [req.user.id];

        if (req.query.date_from) {
            whereClause += ' AND a.start_time >= ?';
            params.push(req.query.date_from);
        }

        if (req.query.date_to) {
            whereClause += ' AND a.start_time <= ?';
            params.push(req.query.date_to);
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
        `, params);

        if (format === 'csv') {
            const csvHeaders = [
                'UUID', 'Title', 'Description', 'Category', 'Start Time', 
                'End Time', 'Duration (seconds)', 'Is Active', 'Created At'
            ];
            
            const csvRows = activities.map(activity => [
                activity.uuid,
                activity.title,
                activity.description || '',
                activity.category_name,
                activity.start_time,
                activity.end_time || '',
                activity.duration || 0,
                activity.is_active ? 'Yes' : 'No',
                activity.created_at
            ]);

            const csvContent = [csvHeaders, ...csvRows]
                .map(row => row.map(field => `"${field}"`).join(','))
                .join('\n');

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="activities-export.csv"');
            res.send(csvContent);
        } else {
            res.json({ activities });
        }

    } catch (error) {
        console.error('Export analytics error:', error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

module.exports = router;
