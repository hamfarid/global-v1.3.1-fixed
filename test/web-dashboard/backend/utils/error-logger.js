/**
 * Error Logger Utility
 * Logs errors to file and console
 */

const fs = require('fs').promises;
const path = require('path');

class ErrorLogger {
    constructor() {
        this.logDir = path.join(__dirname, '../logs');
        this.errorLogFile = path.join(this.logDir, 'errors.log');
        this.errorStatsFile = path.join(this.logDir, 'error-stats.json');
        this.init();
    }

    async init() {
        try {
            await fs.mkdir(this.logDir, { recursive: true });
        } catch (err) {
            console.error('Failed to create logs directory:', err);
        }
    }

    async log(error, context = {}) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            message: error.message,
            code: error.code || error.errorCode,
            statusCode: error.statusCode,
            stack: error.stack,
            context
        };

        // Log to console
        console.error('❌ Error:', JSON.stringify(logEntry, null, 2));

        // Log to file
        try {
            const logLine = JSON.stringify(logEntry) + '\n';
            await fs.appendFile(this.errorLogFile, logLine);
        } catch (err) {
            console.error('Failed to write to error log:', err);
        }

        // Update stats
        await this.updateStats(error);
    }

    async updateStats(error) {
        try {
            let stats = { total: 0, byType: {}, byCode: {}, recent: [] };

            // Read existing stats
            try {
                const data = await fs.readFile(this.errorStatsFile, 'utf8');
                stats = JSON.parse(data);
            } catch (err) {
                // File doesn't exist yet
            }

            // Update stats
            stats.total++;
            
            const errorType = error.errorCode || error.code || 'UNKNOWN';
            stats.byType[errorType] = (stats.byType[errorType] || 0) + 1;
            
            const statusCode = error.statusCode || 500;
            stats.byCode[statusCode] = (stats.byCode[statusCode] || 0) + 1;

            // Add to recent (keep last 50)
            stats.recent.unshift({
                timestamp: new Date().toISOString(),
                message: error.message,
                type: errorType,
                statusCode
            });
            stats.recent = stats.recent.slice(0, 50);

            // Write stats
            await fs.writeFile(this.errorStatsFile, JSON.stringify(stats, null, 2));
        } catch (err) {
            console.error('Failed to update error stats:', err);
        }
    }

    async getStats() {
        try {
            const data = await fs.readFile(this.errorStatsFile, 'utf8');
            return JSON.parse(data);
        } catch (err) {
            return { total: 0, byType: {}, byCode: {}, recent: [] };
        }
    }

    async getRecentErrors(limit = 20) {
        try {
            const data = await fs.readFile(this.errorLogFile, 'utf8');
            const lines = data.trim().split('\n');
            const errors = lines
                .slice(-limit)
                .reverse()
                .map(line => {
                    try {
                        return JSON.parse(line);
                    } catch {
                        return null;
                    }
                })
                .filter(Boolean);
            return errors;
        } catch (err) {
            return [];
        }
    }

    async clearLogs() {
        try {
            await fs.writeFile(this.errorLogFile, '');
            await fs.writeFile(this.errorStatsFile, JSON.stringify({
                total: 0,
                byType: {},
                byCode: {},
                recent: []
            }, null, 2));
            return true;
        } catch (err) {
            console.error('Failed to clear logs:', err);
            return false;
        }
    }
}

module.exports = new ErrorLogger();

