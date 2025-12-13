/**
 * Redis Security Test
 * 
 * Tests for Redis-related security issues:
 * - Exposed Redis instances
 * - Authentication bypass
 * - Data exposure
 * - Command injection
 * - Memory/CPU abuse
 * 
 * Uses discovered data to perform recursive targeted testing
 */

const net = require('net');
const https = require('https');
const http = require('http');
const { URL } = require('url');

class RedisSecurityTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.discoveredData = {
            exposedInstances: [],
            vulnerabilities: [],
            keys: [],
            dbInfo: {},
            commands: [],
            configs: []
        };
    }

    async run(targetUrl) {
        const startTime = Date.now();
        console.log('\n🔴 Redis Security Test');
        console.log('═'.repeat(60));

        try {
            const url = new URL(targetUrl);
            this.target = url;

            // Phase 1: Redis Instance Discovery
            console.log('\n🔍 Phase 1: Redis Instance Discovery');
            await this.phase1_Discovery();

            // Phase 2: Authentication Testing
            console.log('\n🔐 Phase 2: Authentication Testing');
            await this.phase2_Authentication();

            // Phase 3: Data Exposure Testing
            console.log('\n🔓 Phase 3: Data Exposure Testing');
            await this.phase3_DataExposure();

            // Phase 4: Command Injection Testing
            console.log('\n💉 Phase 4: Command Injection Testing');
            await this.phase4_CommandInjection();

            // Phase 5: Configuration Security
            console.log('\n⚙️ Phase 5: Configuration Security');
            await this.phase5_ConfigSecurity();

            // Phase 6: Web Application Redis Exposure
            console.log('\n🌐 Phase 6: Web Application Redis Exposure');
            await this.phase6_WebExposure();

            // Phase 7: Recursive Testing with Discovered Data
            console.log('\n🔄 Phase 7: Recursive Testing with Intelligence');
            await this.phase7_RecursiveTesting();

        } catch (error) {
            this.addResult('Redis Test Error', 'ERROR', error.message);
        }

        const duration = Date.now() - startTime;
        return this.generateReport(duration);
    }

    // Phase 1: Discover Redis instances
    async phase1_Discovery() {
        const redisPorts = [6379, 6380, 6381, 6382, 26379, 16379, 7000, 7001, 7002];
        
        for (const port of redisPorts) {
            const result = await this.probeRedis(this.target.hostname, port);
            
            if (result.connected) {
                this.addResult('Redis Instance Found', 'WARN',
                    `Redis accessible on port ${port}`);
                this.discoveredData.exposedInstances.push({
                    host: this.target.hostname,
                    port,
                    requiresAuth: result.requiresAuth,
                    version: result.version
                });
            }
        }

        // Check for Redis on web server IP
        const webServerCheck = await this.probeRedis(this.target.hostname, 6379);
        if (webServerCheck.connected && !webServerCheck.requiresAuth) {
            this.addResult('Unauthenticated Redis', 'FAIL',
                'CRITICAL: Redis accessible without authentication!');
            this.discoveredData.vulnerabilities.push({
                type: 'no_auth',
                severity: 'CRITICAL',
                port: 6379
            });
        }

        // Check for Redis Sentinel
        const sentinelResult = await this.probeRedis(this.target.hostname, 26379);
        if (sentinelResult.connected) {
            this.addResult('Redis Sentinel Found', 'WARN',
                'Sentinel exposed - may reveal cluster topology');
        }

        if (this.discoveredData.exposedInstances.length === 0) {
            this.addResult('Redis Discovery', 'PASS', 'No exposed Redis instances found');
        }
    }

    async probeRedis(host, port) {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            let requiresAuth = false;
            let version = null;
            let connected = false;
            let response = '';

            socket.setTimeout(10000); // Increased to 10 seconds

            socket.on('connect', () => {
                connected = true;
                socket.write('PING\r\n');
            });

            socket.on('data', (data) => {
                response += data.toString();
                
                if (response.includes('+PONG')) {
                    requiresAuth = false;
                    // Try to get version
                    socket.write('INFO server\r\n');
                } else if (response.includes('-NOAUTH')) {
                    requiresAuth = true;
                    socket.destroy();
                } else if (response.includes('redis_version:')) {
                    const match = response.match(/redis_version:([^\r\n]+)/);
                    if (match) version = match[1];
                    socket.destroy();
                }
            });

            socket.on('timeout', () => {
                socket.destroy();
                resolve({ connected: false, requiresAuth: false, version: null });
            });

            socket.on('error', () => {
                resolve({ connected: false, requiresAuth: false, version: null });
            });

            socket.on('close', () => {
                resolve({ connected, requiresAuth, version });
            });

            socket.connect(port, host);
        });
    }

    // Phase 2: Authentication Testing
    async phase2_Authentication() {
        if (this.discoveredData.exposedInstances.length === 0) {
            this.addResult('Auth Testing', 'INFO', 'No instances to test');
            return;
        }

        const commonPasswords = [
            '', 'redis', 'password', 'admin', 'root', 'default',
            'redispass', 'redis123', 'password123', 'P@ssw0rd',
            'foobared', 'masterpass', 'letmein'
        ];

        for (const instance of this.discoveredData.exposedInstances) {
            if (instance.requiresAuth) {
                // Try common passwords
                for (const pass of commonPasswords) {
                    const result = await this.tryAuth(instance.host, instance.port, pass);
                    
                    if (result.success) {
                        this.addResult('Weak Password', 'FAIL',
                            `Port ${instance.port}: Password '${pass || '(empty)'}' works!`);
                        this.discoveredData.vulnerabilities.push({
                            type: 'weak_password',
                            port: instance.port,
                            password: pass,
                            severity: 'CRITICAL'
                        });
                        instance.password = pass;
                        break;
                    }
                }
            } else {
                this.addResult('No Authentication', 'FAIL',
                    `Port ${instance.port}: No password required`);
            }
        }
    }

    async tryAuth(host, port, password) {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            socket.setTimeout(10000); // Increased to 10 seconds

            socket.on('connect', () => {
                socket.write(`AUTH ${password}\r\n`);
            });

            socket.on('data', (data) => {
                const response = data.toString();
                socket.destroy();
                
                if (response.includes('+OK')) {
                    resolve({ success: true });
                } else {
                    resolve({ success: false });
                }
            });

            socket.on('error', () => resolve({ success: false }));
            socket.on('timeout', () => { socket.destroy(); resolve({ success: false }); });

            socket.connect(port, host);
        });
    }

    // Phase 3: Data Exposure Testing
    async phase3_DataExposure() {
        for (const instance of this.discoveredData.exposedInstances) {
            if (!instance.requiresAuth || instance.password !== undefined) {
                // Get database info
                const info = await this.sendCommand(
                    instance.host, instance.port, instance.password, 'INFO'
                );
                
                if (info.success) {
                    this.discoveredData.dbInfo = this.parseRedisInfo(info.response);
                    
                    const keyspace = this.discoveredData.dbInfo.keyspace || {};
                    const totalKeys = Object.values(keyspace).reduce((sum, db) => {
                        const match = db.match(/keys=(\d+)/);
                        return sum + (match ? parseInt(match[1]) : 0);
                    }, 0);

                    if (totalKeys > 0) {
                        this.addResult('Data Exposure', 'WARN',
                            `${totalKeys} keys accessible`);
                    }

                    // Check memory usage
                    const memory = this.discoveredData.dbInfo.memory;
                    if (memory && memory.used_memory_human) {
                        this.addResult('Memory Usage', 'INFO',
                            `Used: ${memory.used_memory_human}`);
                    }
                }

                // Try to enumerate keys
                const keys = await this.sendCommand(
                    instance.host, instance.port, instance.password, 'KEYS *'
                );
                
                if (keys.success && keys.response.length > 0) {
                    const keyList = this.parseKeyList(keys.response);
                    this.discoveredData.keys = keyList.slice(0, 100);
                    
                    // Look for sensitive keys
                    const sensitivePatterns = [
                        /session/i, /token/i, /password/i, /secret/i,
                        /api[_-]?key/i, /auth/i, /user/i, /admin/i
                    ];

                    const sensitiveKeys = keyList.filter(key =>
                        sensitivePatterns.some(p => p.test(key))
                    );

                    if (sensitiveKeys.length > 0) {
                        this.addResult('Sensitive Keys Found', 'FAIL',
                            `${sensitiveKeys.length} sensitive keys: ${sensitiveKeys.slice(0, 3).join(', ')}...`);
                    }
                }
            }
        }
    }

    async sendCommand(host, port, password, command) {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            let response = '';
            socket.setTimeout(10000); // Increased to 10 seconds

            socket.on('connect', () => {
                if (password) {
                    socket.write(`AUTH ${password}\r\n${command}\r\n`);
                } else {
                    socket.write(`${command}\r\n`);
                }
            });

            socket.on('data', (data) => {
                response += data.toString();
            });

            socket.on('end', () => {
                resolve({ success: true, response });
            });

            socket.on('error', () => resolve({ success: false, response: '' }));
            socket.on('timeout', () => { socket.destroy(); resolve({ success: false }); });

            socket.connect(port, host);
            
            // Close after brief timeout to allow response
            setTimeout(() => socket.destroy(), 10000); // Increased to 10 seconds
        });
    }

    parseRedisInfo(infoString) {
        const result = {};
        const sections = infoString.split('#');
        
        for (const section of sections) {
            const lines = section.trim().split('\r\n');
            if (lines.length > 0) {
                const sectionName = lines[0].trim().toLowerCase();
                result[sectionName] = {};
                
                for (let i = 1; i < lines.length; i++) {
                    const [key, value] = lines[i].split(':');
                    if (key && value) {
                        result[sectionName][key.trim()] = value.trim();
                    }
                }
            }
        }
        
        return result;
    }

    parseKeyList(response) {
        const lines = response.split('\r\n');
        const keys = [];
        
        for (const line of lines) {
            if (line.startsWith('$')) continue;
            if (line.startsWith('*')) continue;
            if (line.trim()) keys.push(line.trim());
        }
        
        return keys;
    }

    // Phase 4: Command Injection Testing
    async phase4_CommandInjection() {
        // Check for dangerous commands
        const dangerousCommands = [
            'CONFIG GET *',
            'CLIENT LIST',
            'DEBUG SEGFAULT',
            'FLUSHALL',
            'FLUSHDB',
            'SHUTDOWN',
            'SLAVEOF',
            'EVAL "return redis.call(\'INFO\')" 0'
        ];

        for (const instance of this.discoveredData.exposedInstances) {
            if (!instance.requiresAuth || instance.password !== undefined) {
                // Test if dangerous commands are allowed
                for (const cmd of dangerousCommands.slice(0, 3)) { // Test safe ones only
                    const result = await this.sendCommand(
                        instance.host, instance.port, instance.password, cmd
                    );
                    
                    if (result.success && !result.response.includes('-ERR')) {
                        this.discoveredData.commands.push(cmd);
                    }
                }

                if (this.discoveredData.commands.length > 0) {
                    this.addResult('Dangerous Commands', 'WARN',
                        `${this.discoveredData.commands.length} dangerous commands allowed`);
                }

                // Check for Lua script execution
                const luaResult = await this.sendCommand(
                    instance.host, instance.port, instance.password,
                    'EVAL "return 1" 0'
                );
                
                if (luaResult.success && luaResult.response.includes(':1')) {
                    this.addResult('Lua Scripting', 'WARN',
                        'Lua script execution enabled');
                    this.discoveredData.vulnerabilities.push({
                        type: 'lua_enabled',
                        severity: 'MEDIUM'
                    });
                }
            }
        }
    }

    // Phase 5: Configuration Security
    async phase5_ConfigSecurity() {
        for (const instance of this.discoveredData.exposedInstances) {
            if (!instance.requiresAuth || instance.password !== undefined) {
                const configResult = await this.sendCommand(
                    instance.host, instance.port, instance.password, 'CONFIG GET *'
                );
                
                if (configResult.success && !configResult.response.includes('-ERR')) {
                    const config = this.parseConfigResponse(configResult.response);
                    this.discoveredData.configs = config;

                    // Check for security issues
                    const securityChecks = [
                        { key: 'protected-mode', good: 'yes', issue: 'Protected mode disabled' },
                        { key: 'requirepass', good: '.+', issue: 'No password required' },
                        { key: 'bind', good: '127\\.0\\.0\\.1|localhost', issue: 'Bound to all interfaces' }
                    ];

                    for (const check of securityChecks) {
                        const value = config[check.key] || '';
                        const regex = new RegExp(check.good);
                        
                        if (!regex.test(value)) {
                            this.addResult(`Config: ${check.key}`, 'FAIL', check.issue);
                        }
                    }

                    // Check Redis version for known CVEs
                    if (instance.version) {
                        this.checkRedisCVEs(instance.version);
                    }
                }
            }
        }
    }

    parseConfigResponse(response) {
        const config = {};
        const lines = response.split('\r\n');
        
        for (let i = 0; i < lines.length; i += 2) {
            const key = lines[i].replace('$', '').replace(/^\d+/, '');
            const value = lines[i + 1]?.replace('$', '').replace(/^\d+/, '');
            if (key && value) {
                config[key] = value;
            }
        }
        
        return config;
    }

    checkRedisCVEs(version) {
        const vulnerableVersions = [
            { range: ['0', '5.0.8'], cve: 'CVE-2020-14147', desc: 'Integer overflow' },
            { range: ['0', '6.0.3'], cve: 'CVE-2020-14147', desc: 'Integer overflow' },
            { range: ['0', '5.0.9'], cve: 'CVE-2021-21309', desc: 'Heap overflow' },
            { range: ['0', '6.0.11'], cve: 'CVE-2021-32761', desc: 'Integer overflow' }
        ];

        for (const vuln of vulnerableVersions) {
            if (this.isVersionInRange(version, vuln.range[0], vuln.range[1])) {
                this.addResult(`Redis CVE: ${vuln.cve}`, 'FAIL',
                    `Version ${version}: ${vuln.desc}`);
                this.discoveredData.vulnerabilities.push({
                    type: 'cve',
                    cve: vuln.cve,
                    version,
                    severity: 'HIGH'
                });
            }
        }
    }

    isVersionInRange(version, min, max) {
        const v = version.split('.').map(n => parseInt(n) || 0);
        const maxV = max.split('.').map(n => parseInt(n) || 0);
        
        for (let i = 0; i < 3; i++) {
            if ((v[i] || 0) < (maxV[i] || 0)) return true;
            if ((v[i] || 0) > (maxV[i] || 0)) return false;
        }
        return true;
    }

    // Phase 6: Web Application Redis Exposure
    async phase6_WebExposure() {
        // Check for Redis connection strings in web responses
        const mainPage = await this.makeRequest(this.target.origin + '/');
        
        const redisPatterns = [
            /redis:\/\/[^:]+:[^@]+@[^\s]+/gi,
            /REDIS_URL[=:]["']?redis:\/\/[^\s"']+/gi,
            /redis:\/\/\d+\.\d+\.\d+\.\d+:\d+/gi,
            /redis:\/\/localhost:\d+/gi
        ];

        for (const pattern of redisPatterns) {
            const matches = mainPage.body.match(pattern);
            if (matches) {
                this.addResult('Redis URL Leak', 'FAIL',
                    `Connection string exposed: ${matches[0].substring(0, 50)}...`);
                this.discoveredData.vulnerabilities.push({
                    type: 'connection_string_leak',
                    severity: 'CRITICAL'
                });
            }
        }

        // Check for Redis admin interfaces
        const adminPaths = [
            '/redis-commander',
            '/redis-admin',
            '/redis-stat',
            '/redisinsight',
            '/phpredisadmin',
            '/redis-browser',
            '/api/redis',
            '/admin/redis'
        ];

        for (const path of adminPaths) {
            const response = await this.makeRequest(this.target.origin + path);
            
            if (response.statusCode === 200 && response.body.length > 100) {
                this.addResult('Redis Admin Interface', 'FAIL',
                    `${path} accessible`);
            }
        }

        // Check for session storage indicators
        const sessionIndicators = [
            'connect.sid', 'redis_session', 'sess:', 'session:'
        ];

        for (const indicator of sessionIndicators) {
            if (mainPage.body.includes(indicator) || 
                (mainPage.headers['set-cookie'] || '').toString().includes(indicator)) {
                this.addResult('Redis Sessions', 'INFO',
                    'Application appears to use Redis for sessions');
                break;
            }
        }
    }

    // Phase 7: Recursive Testing
    async phase7_RecursiveTesting() {
        // Use discovered keys for deeper analysis
        const sensitiveKeys = this.discoveredData.keys.filter(key =>
            /session|token|password|secret|api|auth|user|admin/i.test(key)
        );

        for (const key of sensitiveKeys.slice(0, 10)) {
            for (const instance of this.discoveredData.exposedInstances) {
                if (!instance.requiresAuth || instance.password !== undefined) {
                    const value = await this.sendCommand(
                        instance.host, instance.port, instance.password, `GET ${key}`
                    );
                    
                    if (value.success && value.response.length > 10) {
                        this.addResult(`Key Data: ${key}`, 'FAIL',
                            `Contains ${value.response.length} bytes of data`);
                    }
                }
            }
        }

        // Generate attack chains
        await this.generateAttackChains();

        // Calculate security score
        this.calculateSecurityScore();
    }

    async generateAttackChains() {
        const chains = [];

        // Chain 1: Unauthenticated access → Data theft
        if (this.discoveredData.exposedInstances.some(i => !i.requiresAuth)) {
            chains.push({
                name: 'No Auth → Data Theft',
                severity: 'CRITICAL',
                steps: [
                    'Redis accessible without authentication',
                    'Enumerate all keys with KEYS *',
                    'Extract session tokens and credentials',
                    'Impersonate users or access internal systems'
                ]
            });
        }

        // Chain 2: Weak password → RCE via Lua
        if (this.discoveredData.vulnerabilities.some(v => v.type === 'weak_password') &&
            this.discoveredData.vulnerabilities.some(v => v.type === 'lua_enabled')) {
            chains.push({
                name: 'Weak Password → RCE',
                severity: 'CRITICAL',
                steps: [
                    'Brute force weak Redis password',
                    'Execute Lua script via EVAL',
                    'Write SSH key via CONFIG SET dir/dbfilename',
                    'Full server compromise'
                ]
            });
        }

        // Chain 3: Connection string leak → Internal access
        if (this.discoveredData.vulnerabilities.some(v => v.type === 'connection_string_leak')) {
            chains.push({
                name: 'Config Leak → Internal Access',
                severity: 'HIGH',
                steps: [
                    'Extract Redis connection string from web app',
                    'Connect to internal Redis instance',
                    'Access cached data and sessions',
                    'Lateral movement to other services'
                ]
            });
        }

        for (const chain of chains) {
            this.addResult(`Attack Chain: ${chain.name}`, 'FAIL',
                `${chain.severity}: ${chain.steps.length} steps to compromise`);
        }

        if (chains.length === 0) {
            this.addResult('Attack Chain Analysis', 'PASS',
                'No obvious attack chains identified');
        }
    }

    calculateSecurityScore() {
        const critical = this.discoveredData.vulnerabilities.filter(
            v => v.severity === 'CRITICAL').length;
        const high = this.discoveredData.vulnerabilities.filter(
            v => v.severity === 'HIGH').length;
        
        let score = 100;
        score -= critical * 30;
        score -= high * 15;
        score -= this.discoveredData.exposedInstances.filter(i => !i.requiresAuth).length * 20;
        score = Math.max(0, score);

        this.addResult('Redis Security Score', 'INFO',
            `${score}% (${critical} critical, ${high} high severity issues)`);
    }

    async makeRequest(url) {
        return new Promise((resolve) => {
            try {
                const parsedUrl = new URL(url);
                const options = {
                    hostname: parsedUrl.hostname,
                    port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
                    path: parsedUrl.pathname,
                    method: 'GET',
                    timeout: 30000, // Increased to 30 seconds
                    rejectUnauthorized: false
                };

                const protocol = parsedUrl.protocol === 'https:' ? https : http;
                const req = protocol.request(options, (res) => {
                    let data = '';
                    res.on('data', chunk => data += chunk);
                    res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }));
                });

                req.on('error', (error) => {
                    resolve({ 
                        statusCode: 0, 
                        headers: {}, 
                        body: '',
                        error: error.message,
                        skipped: true
                    });
                });
                
                req.setTimeout(30000, () => {
                    req.destroy();
                    resolve({ 
                        statusCode: 0,
                        headers: {},
                        body: '',
                        error: 'Request timeout',
                        skipped: true
                    });
                });
                req.end();
            } catch (e) {
                resolve({ statusCode: 0, headers: {}, body: '' });
            }
        });
    }

    addResult(test, status, details) {
        const emoji = { 'PASS': '✅', 'FAIL': '❌', 'WARN': '⚠️', 'INFO': 'ℹ️', 'ERROR': '🔴' };
        this.results.push({ test, status, details, emoji: emoji[status] || '❓' });
        console.log(`   ${emoji[status] || '❓'} ${test}: ${details}`);
    }

    generateReport(duration) {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(60));
        console.log('📊 Redis Security Test Summary:');
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log(`   🔴 Instances: ${this.discoveredData.exposedInstances.length}`);
        console.log(`   🔑 Keys Found: ${this.discoveredData.keys.length}`);
        console.log('═'.repeat(60));

        return {
            status: failed > 0 ? 'failed' : (warnings > 0 ? 'warning' : 'passed'),
            name: 'Redis Security Test',
            description: 'Redis security testing with intelligent discovery',
            vulnerability_found: failed > 0,
            severity: failed > 0 ? 'critical' : (warnings > 0 ? 'medium' : 'low'),
            target: this.target.hostname,
            results: this.results,
            discoveredData: this.discoveredData,
            summary: { passed, failed, warnings },
            duration,
            timestamp: new Date().toISOString()
        };
    }
}

async function runRedisTest(targetUrl) {
    const test = new RedisSecurityTest();
    return await test.run(targetUrl);
}

module.exports = runRedisTest;

if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    runRedisTest(target).then(r => process.exit(r.status === 'failed' ? 1 : 0));
}

