const fs = require('fs');
const path = require('path');
const os = require('os');

class MonitoringSystem {
    constructor() {
        this.logsDir = path.join(__dirname, 'logs');
        this.monitoringFile = path.join(this.logsDir, 'monitoring.json');
        this.ensureLogsDir();
    }

    ensureLogsDir() {
        if (!fs.existsSync(this.logsDir)) {
            fs.mkdirSync(this.logsDir, { recursive: true });
        }
    }

    // Get system metrics
    getSystemMetrics() {
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        const usedMem = totalMem - freeMem;
        
        return {
            timestamp: new Date().toISOString(),
            cpu: {
                cores: os.cpus().length,
                model: os.cpus()[0].model,
                usage: this.getCPUUsage()
            },
            memory: {
                total: this.formatBytes(totalMem),
                used: this.formatBytes(usedMem),
                free: this.formatBytes(freeMem),
                usagePercent: ((usedMem / totalMem) * 100).toFixed(2)
            },
            uptime: this.formatUptime(os.uptime()),
            platform: os.platform(),
            hostname: os.hostname()
        };
    }

    getCPUUsage() {
        const cpus = os.cpus();
        let totalIdle = 0;
        let totalTick = 0;

        cpus.forEach(cpu => {
            for (let type in cpu.times) {
                totalTick += cpu.times[type];
            }
            totalIdle += cpu.times.idle;
        });

        const idle = totalIdle / cpus.length;
        const total = totalTick / cpus.length;
        const usage = 100 - ~~(100 * idle / total);
        
        return usage + '%';
    }

    formatBytes(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes === 0) return '0 Bytes';
        const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
        return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
    }

    formatUptime(seconds) {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${days}d ${hours}h ${minutes}m`;
    }

    // Log activity
    logActivity(type, action, details) {
        const log = {
            timestamp: new Date().toISOString(),
            type, // 'backend', 'frontend', 'database', 'test'
            action,
            details,
            system: this.getSystemMetrics()
        };

        // Append to monitoring file
        let logs = [];
        if (fs.existsSync(this.monitoringFile)) {
            const content = fs.readFileSync(this.monitoringFile, 'utf8').trim();
            if (content) {
                try {
                    logs = JSON.parse(content);
                } catch (e) {
                    console.warn('Failed to parse monitoring file, starting fresh:', e.message);
                    logs = [];
                }
            }
        }

        logs.push(log);

        // Keep only last 1000 logs
        if (logs.length > 1000) {
            logs = logs.slice(-1000);
        }

        fs.writeFileSync(this.monitoringFile, JSON.stringify(logs, null, 2));

        return log;
    }

    // Get recent logs
    getRecentLogs(limit = 50, type = null) {
        if (!fs.existsSync(this.monitoringFile)) {
            return [];
        }

        const content = fs.readFileSync(this.monitoringFile, 'utf8');
        let logs = [];
        try {
            const trimmedContent = content.trim();
            if (trimmedContent) {
                logs = JSON.parse(trimmedContent);
            }
        } catch (e) {
            console.warn('Failed to parse monitoring file:', e.message);
            logs = [];
        }

        if (type) {
            logs = logs.filter(log => log.type === type);
        }

        return logs.slice(-limit);
    }

    // Get statistics
    getStats() {
        if (!fs.existsSync(this.monitoringFile)) {
            return {
                totalLogs: 0,
                byType: {},
                recentActivity: []
            };
        }

        const content = fs.readFileSync(this.monitoringFile, 'utf8');
        const logs = JSON.parse(content);

        const byType = {};
        logs.forEach(log => {
            byType[log.type] = (byType[log.type] || 0) + 1;
        });

        return {
            totalLogs: logs.length,
            byType,
            recentActivity: logs.slice(-10),
            systemMetrics: this.getSystemMetrics()
        };
    }
}

module.exports = new MonitoringSystem();

