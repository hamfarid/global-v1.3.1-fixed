/**
 * Docker Security Test
 * 
 * Tests for Docker-related security issues:
 * - Exposed Docker API
 * - Container escape vulnerabilities
 * - Docker daemon misconfigurations
 * - Registry security
 * - Container network security
 * 
 * Uses discovered data to perform recursive targeted testing
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

class DockerSecurityTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.discoveredData = {
            exposedPorts: [],
            containers: [],
            images: [],
            networks: [],
            vulnerabilities: [],
            registries: [],
            secrets: []
        };
    }

    async run(targetUrl) {
        const startTime = Date.now();
        console.log('\n🐳 Docker Security Test');
        console.log('═'.repeat(60));

        try {
            const url = new URL(targetUrl);
            this.target = url;

            // Phase 1: Docker API Exposure Detection
            console.log('\n🔍 Phase 1: Docker API Exposure');
            await this.phase1_APIExposure();

            // Phase 2: Docker Registry Security
            console.log('\n📦 Phase 2: Docker Registry Security');
            await this.phase2_RegistrySecurity();

            // Phase 3: Container Information Disclosure
            console.log('\n🔓 Phase 3: Container Information Disclosure');
            await this.phase3_InfoDisclosure();

            // Phase 4: Network Security
            console.log('\n🌐 Phase 4: Container Network Security');
            await this.phase4_NetworkSecurity();

            // Phase 5: Common Vulnerabilities
            console.log('\n⚠️ Phase 5: Common Docker Vulnerabilities');
            await this.phase5_CommonVulnerabilities();

            // Phase 6: Recursive Testing with Discovered Data
            console.log('\n🔄 Phase 6: Recursive Testing with Intelligence');
            await this.phase6_RecursiveTesting();

        } catch (error) {
            this.addResult('Docker Test Error', 'ERROR', error.message);
        }

        const duration = Date.now() - startTime;
        return this.generateReport(duration);
    }

    // Phase 1: Check for exposed Docker API
    async phase1_APIExposure() {
        const dockerPorts = [2375, 2376, 2377, 4243, 4244];
        const apiEndpoints = [
            { path: '/version', desc: 'Docker Version' },
            { path: '/info', desc: 'Docker Info' },
            { path: '/containers/json', desc: 'Container List' },
            { path: '/images/json', desc: 'Image List' },
            { path: '/_ping', desc: 'Docker Ping' }
        ];

        // Test default Docker API ports
        for (const port of dockerPorts) {
            const response = await this.makeRequest(`http://${this.target.hostname}:${port}/_ping`);
            
            if (response.statusCode === 200 && response.body === 'OK') {
                this.addResult('Docker API Exposed', 'FAIL',
                    `CRITICAL: Docker API exposed on port ${port}!`);
                this.discoveredData.exposedPorts.push(port);
                this.discoveredData.vulnerabilities.push({
                    type: 'exposed_docker_api',
                    port,
                    severity: 'CRITICAL'
                });

                // Enumerate containers if API is exposed
                await this.enumerateDockerAPI(port);
            }
        }

        // Test web proxy to Docker
        for (const endpoint of apiEndpoints) {
            const paths = [
                `/docker${endpoint.path}`,
                `/api/docker${endpoint.path}`,
                `/.docker${endpoint.path}`,
                `/v1.40${endpoint.path}`,
                `/v1.41${endpoint.path}`
            ];

            for (const path of paths) {
                const response = await this.makeRequest(this.target.origin + path);
                
                if (response.statusCode === 200 && response.body) {
                    try {
                        const data = JSON.parse(response.body);
                        if (data.Version || data.Containers || data.ID) {
                            this.addResult(`Docker API Proxy: ${endpoint.desc}`, 'FAIL',
                                `Accessible via ${path}`);
                            this.discoveredData.vulnerabilities.push({
                                type: 'docker_api_proxy',
                                path,
                                severity: 'CRITICAL'
                            });
                        }
                    } catch (e) {
                        // Not JSON, ignore
                    }
                }
            }
        }

        if (this.discoveredData.exposedPorts.length === 0) {
            this.addResult('Docker API Exposure', 'PASS', 'No exposed Docker API found');
        }
    }

    async enumerateDockerAPI(port) {
        const baseUrl = `http://${this.target.hostname}:${port}`;
        
        // Get containers
        const containersRes = await this.makeRequest(`${baseUrl}/containers/json?all=true`);
        if (containersRes.statusCode === 200) {
            try {
                const containers = JSON.parse(containersRes.body);
                this.discoveredData.containers = containers;
                this.addResult('Containers Enumerated', 'INFO',
                    `Found ${containers.length} containers`);
                
                for (const container of containers.slice(0, 5)) {
                    console.log(`      📦 ${container.Names?.[0] || container.Id?.substring(0, 12)}`);
                }
            } catch (e) {}
        }

        // Get images
        const imagesRes = await this.makeRequest(`${baseUrl}/images/json`);
        if (imagesRes.statusCode === 200) {
            try {
                const images = JSON.parse(imagesRes.body);
                this.discoveredData.images = images;
                this.addResult('Images Enumerated', 'INFO',
                    `Found ${images.length} images`);
            } catch (e) {}
        }

        // Get networks
        const networksRes = await this.makeRequest(`${baseUrl}/networks`);
        if (networksRes.statusCode === 200) {
            try {
                const networks = JSON.parse(networksRes.body);
                this.discoveredData.networks = networks;
                this.addResult('Networks Enumerated', 'INFO',
                    `Found ${networks.length} networks`);
            } catch (e) {}
        }
    }

    // Phase 2: Docker Registry Security
    async phase2_RegistrySecurity() {
        const registryPorts = [5000, 5001, 5002, 443];
        const registryPaths = [
            '/v2/',
            '/v2/_catalog',
            '/v1/_ping',
            '/v1/search'
        ];

        // Check for exposed registry
        for (const port of registryPorts) {
            for (const path of registryPaths) {
                const url = port === 443 
                    ? `https://${this.target.hostname}${path}`
                    : `http://${this.target.hostname}:${port}${path}`;
                
                const response = await this.makeRequest(url);
                
                if (response.statusCode === 200) {
                    this.addResult('Docker Registry Exposed', 'WARN',
                        `Registry accessible at port ${port}`);
                    this.discoveredData.registries.push({ port, path });

                    // Try to enumerate repositories
                    if (path === '/v2/_catalog') {
                        try {
                            const catalog = JSON.parse(response.body);
                            if (catalog.repositories) {
                                this.addResult('Repository Enumeration', 'FAIL',
                                    `${catalog.repositories.length} repos accessible without auth`);
                            }
                        } catch (e) {}
                    }
                }
            }
        }

        // Check target website for registry endpoint
        const webRegistryPaths = [
            '/docker/registry/v2/',
            '/api/registry/v2/',
            '/registry/v2/'
        ];

        for (const path of webRegistryPaths) {
            const response = await this.makeRequest(this.target.origin + path);
            if (response.statusCode === 200) {
                this.addResult('Web Registry Proxy', 'WARN',
                    `Registry proxy at ${path}`);
            }
        }

        if (this.discoveredData.registries.length === 0) {
            this.addResult('Docker Registry', 'PASS', 'No exposed registry found');
        }
    }

    // Phase 3: Information Disclosure
    async phase3_InfoDisclosure() {
        // Check for Docker-related files
        const dockerFiles = [
            '/Dockerfile',
            '/docker-compose.yml',
            '/docker-compose.yaml',
            '/docker-compose.dev.yml',
            '/docker-compose.prod.yml',
            '/.docker/config.json',
            '/docker-compose.override.yml',
            '/.dockerignore',
            '/docker-entrypoint.sh'
        ];

        for (const file of dockerFiles) {
            const response = await this.makeRequest(this.target.origin + file);
            
            if (response.statusCode === 200 && response.body.length > 0) {
                this.addResult(`Docker File Exposed: ${file}`, 'FAIL',
                    'Sensitive Docker configuration accessible');
                
                // Analyze content for secrets
                await this.analyzeDockerFile(file, response.body);
            }
        }

        // Check response headers for container info
        const mainPage = await this.makeRequest(this.target.origin + '/');
        const headers = mainPage.headers || {};

        const containerHeaders = ['x-container-id', 'x-docker-container', 'x-pod-name', 
            'x-kubernetes-pod', 'x-instance-id'];
        
        for (const header of containerHeaders) {
            if (headers[header]) {
                this.addResult('Container Info Header', 'WARN',
                    `${header}: ${headers[header]}`);
                this.discoveredData.containers.push({
                    id: headers[header],
                    source: 'header'
                });
            }
        }

        // Check for Docker Swarm tokens in responses
        const swarmPatterns = [
            /SWMTKN-[a-zA-Z0-9-]+/g,
            /docker swarm join/gi
        ];

        for (const pattern of swarmPatterns) {
            const matches = mainPage.body.match(pattern);
            if (matches) {
                this.addResult('Swarm Token Leak', 'FAIL',
                    'Docker Swarm join token exposed!');
            }
        }
    }

    async analyzeDockerFile(filename, content) {
        const lower = content.toLowerCase();
        const issues = [];

        // Check for hardcoded secrets
        if (content.match(/password[=:]\s*["']?[a-zA-Z0-9]+/i)) {
            issues.push('Hardcoded password');
            this.discoveredData.secrets.push({ file: filename, type: 'password' });
        }
        if (content.match(/api[_-]?key[=:]\s*["']?[a-zA-Z0-9]+/i)) {
            issues.push('API key');
            this.discoveredData.secrets.push({ file: filename, type: 'api_key' });
        }
        if (content.match(/secret[=:]\s*["']?[a-zA-Z0-9]+/i)) {
            issues.push('Secret value');
            this.discoveredData.secrets.push({ file: filename, type: 'secret' });
        }

        // Dockerfile-specific checks
        if (filename.toLowerCase().includes('dockerfile')) {
            if (lower.includes('from scratch')) {
                this.addResult('Dockerfile: FROM scratch', 'INFO', 'Minimal base image');
            }
            if (content.match(/USER\s+root/i) || !content.match(/USER\s+\w+/i)) {
                issues.push('Runs as root');
            }
            if (lower.includes('--privileged')) {
                issues.push('Privileged mode');
            }
            if (lower.includes('add') && lower.includes('http')) {
                issues.push('ADD from URL (use COPY instead)');
            }
        }

        // Docker-compose specific checks
        if (filename.includes('compose')) {
            if (lower.includes('privileged: true')) {
                issues.push('Privileged containers');
            }
            if (lower.includes('network_mode: host')) {
                issues.push('Host network mode');
            }
            if (lower.includes('pid: host')) {
                issues.push('Host PID namespace');
            }
            if (content.match(/ports:\s*-\s*["']?\d+:\d+/)) {
                issues.push('Port bindings exposed');
            }
        }

        if (issues.length > 0) {
            this.addResult(`Docker File Analysis: ${filename}`, 'WARN',
                `Issues: ${issues.join(', ')}`);
        }
    }

    // Phase 4: Network Security
    async phase4_NetworkSecurity() {
        // Check for internal network exposure
        const internalNetworkPatterns = [
            { pattern: /172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+/, name: 'Docker default bridge' },
            { pattern: /10\.\d+\.\d+\.\d+/, name: 'Private network (Class A)' },
            { pattern: /192\.168\.\d+\.\d+/, name: 'Private network (Class C)' }
        ];

        const mainPage = await this.makeRequest(this.target.origin + '/');
        
        for (const net of internalNetworkPatterns) {
            const matches = mainPage.body.match(net.pattern);
            if (matches) {
                this.addResult('Internal Network Leak', 'WARN',
                    `${net.name} IP found: ${matches[0]}`);
            }
        }

        // Check for container-to-container communication
        const containerEndpoints = [
            '/api/internal',
            '/internal',
            '/health',
            '/healthz',
            '/ready',
            '/metrics'
        ];

        for (const endpoint of containerEndpoints) {
            const response = await this.makeRequest(this.target.origin + endpoint);
            
            if (response.statusCode === 200) {
                // Check if response reveals container info
                if (response.body.includes('container') || 
                    response.body.includes('pod') ||
                    response.body.includes('kubernetes')) {
                    this.addResult('Container Endpoint', 'INFO',
                        `${endpoint} reveals container info`);
                }
            }
        }

        // Check for Kubernetes service discovery
        const k8sPatterns = [
            /kubernetes\.default/i,
            /\.svc\.cluster\.local/i,
            /KUBERNETES_SERVICE/i
        ];

        for (const pattern of k8sPatterns) {
            if (mainPage.body.match(pattern)) {
                this.addResult('Kubernetes Info Leak', 'WARN',
                    'Kubernetes service discovery exposed');
            }
        }
    }

    // Phase 5: Common Vulnerabilities
    async phase5_CommonVulnerabilities() {
        // Check for known Docker CVEs through version
        if (this.discoveredData.exposedPorts.length > 0) {
            const port = this.discoveredData.exposedPorts[0];
            const versionRes = await this.makeRequest(
                `http://${this.target.hostname}:${port}/version`
            );
            
            if (versionRes.statusCode === 200) {
                try {
                    const version = JSON.parse(versionRes.body);
                    const dockerVersion = version.Version;
                    
                    this.checkDockerCVEs(dockerVersion);
                } catch (e) {}
            }
        }

        // Container escape indicators
        const escapeIndicators = [
            { path: '/.dockerenv', desc: 'Docker environment file' },
            { path: '/proc/1/cgroup', desc: 'Container cgroup' },
            { path: '/var/run/docker.sock', desc: 'Docker socket' }
        ];

        // These would only work if we have access inside a container
        this.addResult('Container Escape Check', 'INFO',
            'Would require container access to test');

        // Check for debug endpoints
        const debugEndpoints = [
            '/debug/pprof/',
            '/debug/vars',
            '/api/debug',
            '/_debug'
        ];

        for (const endpoint of debugEndpoints) {
            const response = await this.makeRequest(this.target.origin + endpoint);
            
            if (response.statusCode === 200) {
                this.addResult('Debug Endpoint', 'FAIL',
                    `${endpoint} accessible - may leak container info`);
            }
        }
    }

    checkDockerCVEs(version) {
        const vulnerableVersions = [
            { version: '19.03', cve: 'CVE-2019-14271', desc: 'cp symlink vulnerability' },
            { version: '18.09', cve: 'CVE-2019-5736', desc: 'runc container escape' },
            { version: '1.12', cve: 'CVE-2016-9962', desc: 'container escape' }
        ];

        for (const vuln of vulnerableVersions) {
            if (version.includes(vuln.version)) {
                this.addResult(`Docker CVE: ${vuln.cve}`, 'FAIL',
                    `Version ${version}: ${vuln.desc}`);
                this.discoveredData.vulnerabilities.push({
                    type: 'cve',
                    cve: vuln.cve,
                    version,
                    description: vuln.desc
                });
            }
        }
    }

    // Phase 6: Recursive Testing
    async phase6_RecursiveTesting() {
        // Use discovered containers for deeper testing
        for (const container of this.discoveredData.containers.slice(0, 5)) {
            if (container.Ports) {
                for (const port of container.Ports) {
                    if (port.PublicPort) {
                        this.discoveredData.exposedPorts.push(port.PublicPort);
                        this.addResult('Container Port', 'INFO',
                            `Container exposes port ${port.PublicPort}`);
                    }
                }
            }
        }

        // Use discovered secrets for validation
        for (const secret of this.discoveredData.secrets) {
            this.addResult('Secret Exposure', 'FAIL',
                `${secret.type} found in ${secret.file}`);
        }

        // Generate attack chains
        await this.generateAttackChains();

        // Calculate security score
        this.calculateSecurityScore();
    }

    async generateAttackChains() {
        const chains = [];

        // Chain 1: Exposed API → Container Control
        if (this.discoveredData.exposedPorts.some(p => [2375, 2376, 4243].includes(p))) {
            chains.push({
                name: 'Docker API → Full Control',
                severity: 'CRITICAL',
                steps: [
                    'Docker API exposed without authentication',
                    'Enumerate all containers and images',
                    'Create privileged container',
                    'Mount host filesystem',
                    'Full host compromise'
                ]
            });
        }

        // Chain 2: Registry → Image Poisoning
        if (this.discoveredData.registries.length > 0) {
            chains.push({
                name: 'Registry → Supply Chain Attack',
                severity: 'HIGH',
                steps: [
                    'Docker registry accessible',
                    'Push malicious image',
                    'Target pulls poisoned image',
                    'Code execution in target environment'
                ]
            });
        }

        // Chain 3: Docker Files → Secret Extraction
        if (this.discoveredData.secrets.length > 0) {
            chains.push({
                name: 'Config Files → Credential Theft',
                severity: 'HIGH',
                steps: [
                    'Docker configuration files exposed',
                    'Extract hardcoded credentials',
                    'Access internal services',
                    'Lateral movement'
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
        score -= this.discoveredData.secrets.length * 10;
        score = Math.max(0, score);

        this.addResult('Docker Security Score', 'INFO',
            `${score}% (${critical} critical, ${high} high severity issues)`);
    }

    async makeRequest(url) {
        return new Promise((resolve) => {
            try {
                const parsedUrl = new URL(url);
                const options = {
                    hostname: parsedUrl.hostname,
                    port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
                    path: parsedUrl.pathname + parsedUrl.search,
                    method: 'GET',
                    timeout: 30000, // Increased to 30 seconds
                    headers: { 'User-Agent': 'Docker-Security-Test/1.0' },
                    rejectUnauthorized: false
                };

                const protocol = parsedUrl.protocol === 'https:' ? https : http;
                const req = protocol.request(options, (res) => {
                    let data = '';
                    res.on('data', chunk => data += chunk);
                    res.on('end', () => {
                        resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
                    });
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
                resolve({ 
                    statusCode: 0, 
                    headers: {}, 
                    body: '',
                    error: e.message,
                    skipped: true
                });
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
        console.log('📊 Docker Security Test Summary:');
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log(`   🐳 Containers: ${this.discoveredData.containers.length}`);
        console.log(`   🔓 Vulnerabilities: ${this.discoveredData.vulnerabilities.length}`);
        console.log('═'.repeat(60));

        return {
            status: failed > 0 ? 'failed' : (warnings > 0 ? 'warning' : 'passed'),
            name: 'Docker Security Test',
            description: 'Docker security testing with intelligent discovery',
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

async function runDockerTest(targetUrl) {
    const test = new DockerSecurityTest();
    return await test.run(targetUrl);
}

module.exports = runDockerTest;

if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    runDockerTest(target).then(r => process.exit(r.status === 'failed' ? 1 : 0));
}

