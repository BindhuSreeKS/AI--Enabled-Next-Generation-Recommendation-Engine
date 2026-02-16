const SystemConfig = require('../models/SystemConfig');

module.exports = async (req, res, next) => {
    // Exempt Admin routes and public config fetch
    if (req.path.includes('/admin') || (req.path === '/api/system/config' && req.method === 'GET')) {
        return next();
    }

    try {
        const config = await SystemConfig.findOne();

        if (config && config.maintenanceMode) {
            // Check if user is admin - they should still be able to access
            // This requires the protect middleware to have run, but maintenance runs before most
            // We'll trust the path check or simple token check if needed
            return res.status(503).json({
                success: false,
                message: 'ChicAI is currently undergoing a style upgrade! Please check back in a bit. ✨'
            });
        }
        next();
    } catch (error) {
        next(); // Proceed if DB check fails to avoid total lockdown
    }
};
