/**
 * Comprehensive Session Security Test
 * 
 * Tests for session-related vulnerabilities:
 * - Session fixation
 * - Session hijacking
 * - Session timeout handling
 * - Cookie security attributes
 * - Concurrent session handling
 * - Session token entropy
 * - Session storage security
 * 
 * Uses discovered data to perform recursive targeted testing
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const crypto = require('crypto');

class SessionSecurityTest {
    constructor() {
        this.results = [];
        this.target = null;
        this.discoveredData = {
            sessionCookies: [],
            tokens: [],
            endpoints: [],
            vulnerabilities: [],
            authEndpoints: [],
            sessionIds: [],
            entropy: null
        };
    }

    async run(targetUrl) {
        const startTime = Date.now();
        console.log('\n🔐 Comprehensive Session Security Test');
        console.log('═'.repeat(60));

        try {
            const url = new URL(targetUrl);
            this.target = url;

            // Phase 1: Session Discovery & Cookie Analysis
            console.log('\n🍪 Phase 1: Session Discovery & Cookie Analysis');
            await this.phase1_SessionDiscovery();

            // Phase 2: Session Fixation Testing
            console.log('\n📌 Phase 2: Session Fixation Testing');
            await this.phase2_SessionFixation();

            // Phase 3: Session Token Analysis
            console.log('\n🔑 Phase 3: Session Token Analysis');
            await this.phase3_TokenAnalysis();

            // Phase 4: Session Hijacking Prevention
            console.log('\n🛡️ Phase 4: Session Hijacking Prevention');
            await this.phase4_HijackingPrevention();

            // Phase 5: Concurrent Session Testing
            console.log('\n👥 Phase 5: Concurrent Session Testing');
            await this.phase5_ConcurrentSessions();

            // Phase 6: Session Timeout Testing
            console.log('\n⏰ Phase 6: Session Timeout Testing');
            await this.phase6_TimeoutTesting();

            // Phase 7: Session Storage Security
            console.log('\n💾 Phase 7: Session Storage Security');
            await this.phase7_StorageSecurity();

            // Phase 8: Recursive Testing with Discovered Data
            console.log('\n🔄 Phase 8: Recursive Testing with Intelligence');
            await this.phase8_RecursiveTesting();

        } catch (error) {
            this.addResult('Session Test Error', 'ERROR', error.message);
        }

        const duration = Date.now() - startTime;
        return this.generateReport(duration);
    }

    // Phase 1: Session Discovery
    async phase1_SessionDiscovery() {
        // Get initial cookies from main page
        const response = await this.makeRequest('/');
        const cookies = this.parseCookies(response.headers['set-cookie'] || []);
        
        this.discoveredData.sessionCookies = cookies;

        if (cookies.length > 0) {
            this.addResult('Session Cookies Found', 'INFO', 
                `${cookies.length} cookies discovered`);

            // Analyze each cookie
            for (const cookie of cookies) {
                await this.analyzeCookie(cookie);
            }
        } else {
            this.addResult('No Session Cookies', 'INFO', 'No cookies set on initial request');
        }

        // Discover authentication endpoints
        await this.discoverAuthEndpoints();

        // Check for session in URL (bad practice)
        await this.checkSessionInURL();
    }

    parseCookies(setCookieHeaders) {
        const cookies = [];
        
        for (const header of setCookieHeaders) {
            const parts = header.split(';').map(p => p.trim());
            const [nameValue, ...attributes] = parts;
            const [name, value] = nameValue.split('=');
            
            const cookie = {
                name,
                value,
                httpOnly: false,
                secure: false,
                sameSite: null,
                path: '/',
                expires: null,
                maxAge: null,
                domain: null
            };

            for (const attr of attributes) {
                const lowerAttr = attr.toLowerCase();
                
                if (lowerAttr === 'httponly') {
                    cookie.httpOnly = true;
                } else if (lowerAttr === 'secure') {
                    cookie.secure = true;
                } else if (lowerAttr.startsWith('samesite=')) {
                    cookie.sameSite = attr.split('=')[1];
                } else if (lowerAttr.startsWith('path=')) {
                    cookie.path = attr.split('=')[1];
                } else if (lowerAttr.startsWith('expires=')) {
                    cookie.expires = attr.split('=')[1];
                } else if (lowerAttr.startsWith('max-age=')) {
                    cookie.maxAge = parseInt(attr.split('=')[1]);
                } else if (lowerAttr.startsWith('domain=')) {
                    cookie.domain = attr.split('=')[1];
                }
            }

            cookies.push(cookie);
        }

        return cookies;
    }

    async analyzeCookie(cookie) {
        const issues = [];
        const isSessionCookie = /session|sid|ssid|token|auth|jwt|connect\.sid/i.test(cookie.name);

        if (isSessionCookie) {
            this.discoveredData.sessionIds.push(cookie.value);
            
            // Check security attributes
            if (!cookie.httpOnly) {
                issues.push('Missing HttpOnly flag');
                this.discoveredData.vulnerabilities.push({
                    type: 'missing_httponly',
                    cookie: cookie.name,
                    severity: 'HIGH'
                });
            }

            if (!cookie.secure && this.target.protocol === 'https:') {
                issues.push('Missing Secure flag');
                this.discoveredData.vulnerabilities.push({
                    type: 'missing_secure',
                    cookie: cookie.name,
                    severity: 'HIGH'
                });
            }

            if (!cookie.sameSite || cookie.sameSite.toLowerCase() === 'none') {
                issues.push('SameSite not set or None');
                this.discoveredData.vulnerabilities.push({
                    type: 'weak_samesite',
                    cookie: cookie.name,
                    severity: 'MEDIUM'
                });
            }

            // Check cookie value entropy
            const entropy = this.calculateEntropy(cookie.value);
            if (entropy < 4.0) {
                issues.push(`Low entropy (${entropy.toFixed(2)} bits/char)`);
                this.discoveredData.vulnerabilities.push({
                    type: 'low_entropy',
                    cookie: cookie.name,
                    entropy,
                    severity: 'HIGH'
                });
            }

            if (issues.length > 0) {
                this.addResult(`Cookie: ${cookie.name}`, 'FAIL', issues.join(', '));
            } else {
                this.addResult(`Cookie: ${cookie.name}`, 'PASS', 'All security attributes present');
            }
        }
    }

    async discoverAuthEndpoints() {
        const authPaths = [
            '/login', '/api/login', '/auth/login', '/api/auth/login',
            '/signin', '/api/signin', '/auth/signin',
            '/logout', '/api/logout', '/auth/logout',
            '/register', '/api/register', '/auth/register',
            '/api/session', '/api/sessions', '/session',
            '/api/token', '/api/refresh', '/api/auth/refresh'
        ];

        for (const path of authPaths) {
            const response = await this.makeRequest(path, 'OPTIONS');
            
            if (response.statusCode !== 404) {
                this.discoveredData.authEndpoints.push({
                    path,
                    statusCode: response.statusCode,
                    methods: response.headers['allow'] || 'Unknown'
                });
            }
        }

        if (this.discoveredData.authEndpoints.length > 0) {
            this.addResult('Auth Endpoints', 'INFO', 
                `Found ${this.discoveredData.authEndpoints.length} auth endpoints`);
        }
    }

    async checkSessionInURL() {
        // Check if session ID appears in URL parameters
        const response = await this.makeRequest('/');
        
        const urlPatterns = [
            /[?&](session|sid|sessionid|jsessionid|phpsessid|aspsessionid)=/i,
            /;jsessionid=/i,
            /\/session\/[a-zA-Z0-9]+/i
        ];

        for (const pattern of urlPatterns) {
            if (pattern.test(response.body)) {
                this.addResult('Session in URL', 'FAIL', 
                    'Session ID exposed in URL - vulnerable to session leakage');
                this.discoveredData.vulnerabilities.push({
                    type: 'session_in_url',
                    severity: 'HIGH'
                });
                return;
            }
        }

        this.addResult('Session in URL', 'PASS', 'No session IDs exposed in URLs');
    }

    // Phase 2: Session Fixation Testing
    async phase2_SessionFixation() {
        // Get initial session
        const response1 = await this.makeRequest('/');
        const initialCookies = this.parseCookies(response1.headers['set-cookie'] || []);
        const initialSessionId = this.getSessionId(initialCookies);

        if (!initialSessionId) {
            this.addResult('Session Fixation', 'INFO', 'No session cookie to test');
            return;
        }

        // Try to authenticate with the session
        const loginEndpoint = this.discoveredData.authEndpoints.find(e => 
            e.path.includes('login')) || { path: '/api/login' };

        const response2 = await this.makeRequest(loginEndpoint.path, 'POST', {
            'Content-Type': 'application/json',
            'Cookie': `${initialSessionId.name}=${initialSessionId.value}`
        }, JSON.stringify({ username: 'test', password: 'test' }));

        const newCookies = this.parseCookies(response2.headers['set-cookie'] || []);
        const newSessionId = this.getSessionId(newCookies);

        if (newSessionId) {
            if (newSessionId.value === initialSessionId.value) {
                this.addResult('Session Fixation', 'FAIL',
                    'Session ID NOT regenerated after login attempt');
                this.discoveredData.vulnerabilities.push({
                    type: 'session_fixation',
                    severity: 'CRITICAL'
                });
            } else {
                this.addResult('Session Fixation', 'PASS',
                    'Session ID regenerated after login');
            }
        } else {
            this.addResult('Session Fixation', 'INFO',
                'Could not verify session regeneration');
        }

        // Test if we can set our own session ID
        await this.testSessionInjection();
    }

    getSessionId(cookies) {
        return cookies.find(c => 
            /session|sid|ssid|token|auth|connect\.sid/i.test(c.name));
    }

    async testSessionInjection() {
        // Try to set a custom session ID
        const customSessionId = 'attacker_controlled_session_123';
        
        const response = await this.makeRequest('/', 'GET', {
            'Cookie': `session=${customSessionId}; connect.sid=${customSessionId}`
        });

        const returnedCookies = this.parseCookies(response.headers['set-cookie'] || []);
        
        for (const cookie of returnedCookies) {
            if (cookie.value === customSessionId) {
                this.addResult('Session Injection', 'FAIL',
                    'Server accepts attacker-controlled session IDs');
                this.discoveredData.vulnerabilities.push({
                    type: 'session_injection',
                    severity: 'CRITICAL'
                });
                return;
            }
        }

        this.addResult('Session Injection', 'PASS',
            'Server generates its own session IDs');
    }

    // Phase 3: Session Token Analysis
    async phase3_TokenAnalysis() {
        // Collect multiple session tokens
        const tokens = [];
        
        for (let i = 0; i < 5; i++) {
            const response = await this.makeRequest('/', 'GET', {}, null, true);
            const cookies = this.parseCookies(response.headers['set-cookie'] || []);
            const sessionCookie = this.getSessionId(cookies);
            
            if (sessionCookie) {
                tokens.push(sessionCookie.value);
            }
        }

        this.discoveredData.tokens = tokens;

        if (tokens.length < 2) {
            this.addResult('Token Analysis', 'INFO', 'Insufficient tokens for analysis');
            return;
        }

        // Check for patterns
        await this.analyzeTokenPatterns(tokens);
        
        // Check entropy
        await this.analyzeTokenEntropy(tokens);
        
        // Check for sequential tokens
        await this.checkSequentialTokens(tokens);
    }

    async analyzeTokenPatterns(tokens) {
        // Check if tokens share common prefixes
        const prefixes = tokens.map(t => t.substring(0, 10));
        const uniquePrefixes = [...new Set(prefixes)];
        
        if (uniquePrefixes.length === 1 && tokens.length > 1) {
            this.addResult('Token Pattern', 'WARN',
                'All tokens share common prefix - may be predictable');
        }

        // Check for timestamp patterns
        const hasTimestamp = tokens.some(t => 
            /\d{10,13}/.test(t) || /[0-9a-f]{8}-/.test(t));
        
        if (hasTimestamp) {
            this.addResult('Token Pattern', 'WARN',
                'Token may contain timestamp - potential prediction vector');
        }

        // Check for base64 structure
        const isBase64 = tokens.every(t => 
            /^[A-Za-z0-9+/=]+$/.test(t) && t.length % 4 === 0);
        
        if (isBase64) {
            this.addResult('Token Format', 'INFO', 'Tokens appear to be Base64 encoded');
            
            // Try to decode and analyze
            try {
                const decoded = Buffer.from(tokens[0], 'base64').toString('utf8');
                if (decoded.includes('{') && decoded.includes('}')) {
                    this.addResult('Token Content', 'WARN',
                        'Token contains JSON data - check for sensitive info');
                }
            } catch (e) {
                // Not valid base64
            }
        }
    }

    async analyzeTokenEntropy(tokens) {
        const entropies = tokens.map(t => this.calculateEntropy(t));
        const avgEntropy = entropies.reduce((a, b) => a + b, 0) / entropies.length;
        
        this.discoveredData.entropy = avgEntropy;

        if (avgEntropy < 3.5) {
            this.addResult('Token Entropy', 'FAIL',
                `Very low entropy: ${avgEntropy.toFixed(2)} bits/char - easily guessable`);
            this.discoveredData.vulnerabilities.push({
                type: 'low_token_entropy',
                entropy: avgEntropy,
                severity: 'CRITICAL'
            });
        } else if (avgEntropy < 4.5) {
            this.addResult('Token Entropy', 'WARN',
                `Low entropy: ${avgEntropy.toFixed(2)} bits/char - consider stronger tokens`);
        } else {
            this.addResult('Token Entropy', 'PASS',
                `Good entropy: ${avgEntropy.toFixed(2)} bits/char`);
        }
    }

    async checkSequentialTokens(tokens) {
        // Check if tokens appear to be sequential
        const numbers = tokens.map(t => {
            const match = t.match(/\d+/);
            return match ? parseInt(match[0]) : null;
        }).filter(n => n !== null);

        if (numbers.length >= 2) {
            const diffs = [];
            for (let i = 1; i < numbers.length; i++) {
                diffs.push(numbers[i] - numbers[i-1]);
            }
            
            const allSameDiff = diffs.every(d => d === diffs[0]);
            if (allSameDiff && diffs[0] !== 0) {
                this.addResult('Sequential Tokens', 'FAIL',
                    `Tokens appear sequential (diff: ${diffs[0]}) - predictable!`);
                this.discoveredData.vulnerabilities.push({
                    type: 'sequential_tokens',
                    severity: 'CRITICAL'
                });
            }
        }
    }

    calculateEntropy(str) {
        if (!str || str.length === 0) return 0;
        
        const freq = {};
        for (const char of str) {
            freq[char] = (freq[char] || 0) + 1;
        }

        let entropy = 0;
        const len = str.length;
        
        for (const char in freq) {
            const p = freq[char] / len;
            entropy -= p * Math.log2(p);
        }

        return entropy;
    }

    // Phase 4: Session Hijacking Prevention
    async phase4_HijackingPrevention() {
        // Test if session is bound to IP
        await this.testIPBinding();
        
        // Test if session is bound to User-Agent
        await this.testUserAgentBinding();
        
        // Test for session ID in headers
        await this.testSessionInHeaders();
    }

    async testIPBinding() {
        // Get a session
        const response1 = await this.makeRequest('/');
        const cookies = this.parseCookies(response1.headers['set-cookie'] || []);
        const sessionCookie = this.getSessionId(cookies);

        if (!sessionCookie) {
            this.addResult('IP Binding', 'INFO', 'No session to test');
            return;
        }

        // Try to use session with different IP header
        const response2 = await this.makeRequest('/', 'GET', {
            'Cookie': `${sessionCookie.name}=${sessionCookie.value}`,
            'X-Forwarded-For': '1.2.3.4',
            'X-Real-IP': '1.2.3.4'
        });

        // If we get a new session, IP binding might be active
        const newCookies = this.parseCookies(response2.headers['set-cookie'] || []);
        const newSession = this.getSessionId(newCookies);

        if (newSession && newSession.value !== sessionCookie.value) {
            this.addResult('IP Binding', 'PASS',
                'Session appears bound to IP address');
        } else if (response2.statusCode === 401 || response2.statusCode === 403) {
            this.addResult('IP Binding', 'PASS',
                'Session rejected with different IP');
        } else {
            this.addResult('IP Binding', 'WARN',
                'Session may not be bound to IP - check server logs');
        }
    }

    async testUserAgentBinding() {
        // Get a session
        const response1 = await this.makeRequest('/', 'GET', {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
        });
        const cookies = this.parseCookies(response1.headers['set-cookie'] || []);
        const sessionCookie = this.getSessionId(cookies);

        if (!sessionCookie) {
            this.addResult('User-Agent Binding', 'INFO', 'No session to test');
            return;
        }

        // Try with different User-Agent
        const response2 = await this.makeRequest('/', 'GET', {
            'Cookie': `${sessionCookie.name}=${sessionCookie.value}`,
            'User-Agent': 'curl/7.68.0'
        });

        const newCookies = this.parseCookies(response2.headers['set-cookie'] || []);
        const newSession = this.getSessionId(newCookies);

        if (newSession && newSession.value !== sessionCookie.value) {
            this.addResult('User-Agent Binding', 'PASS',
                'Session bound to User-Agent');
        } else if (response2.statusCode === 401 || response2.statusCode === 403) {
            this.addResult('User-Agent Binding', 'PASS',
                'Session rejected with different User-Agent');
        } else {
            this.addResult('User-Agent Binding', 'INFO',
                'Session not bound to User-Agent (common but less secure)');
        }
    }

    async testSessionInHeaders() {
        const response = await this.makeRequest('/');
        const headers = response.headers;

        // Check for session-related headers that might leak info
        const sensitiveHeaders = [
            'x-session-id', 'x-session', 'session-id', 'x-auth-token',
            'x-user-id', 'x-request-id', 'x-correlation-id'
        ];

        const leakedHeaders = [];
        for (const header of sensitiveHeaders) {
            if (headers[header]) {
                leakedHeaders.push(`${header}: ${headers[header]}`);
            }
        }

        if (leakedHeaders.length > 0) {
            this.addResult('Session in Headers', 'WARN',
                `Session info in response headers: ${leakedHeaders.join(', ')}`);
        } else {
            this.addResult('Session in Headers', 'PASS',
                'No session info leaked in response headers');
        }
    }

    // Phase 5: Concurrent Session Testing
    async phase5_ConcurrentSessions() {
        // Try to create multiple sessions
        const sessions = [];
        
        for (let i = 0; i < 3; i++) {
            const response = await this.makeRequest('/', 'GET', {}, null, true);
            const cookies = this.parseCookies(response.headers['set-cookie'] || []);
            const session = this.getSessionId(cookies);
            if (session) {
                sessions.push(session.value);
            }
        }

        const uniqueSessions = [...new Set(sessions)];
        
        if (uniqueSessions.length === sessions.length) {
            this.addResult('Concurrent Sessions', 'INFO',
                `${sessions.length} unique sessions created - check if limits enforced`);
        }

        // Test if old sessions are invalidated on new login
        await this.testSessionInvalidation();
    }

    async testSessionInvalidation() {
        // This would require actual authentication
        this.addResult('Session Invalidation', 'INFO',
            'Requires valid credentials to test logout invalidation');
    }

    // Phase 6: Session Timeout Testing
    async phase6_TimeoutTesting() {
        // Check for timeout-related cookies
        for (const cookie of this.discoveredData.sessionCookies) {
            if (cookie.maxAge) {
                const hours = cookie.maxAge / 3600;
                if (hours > 24) {
                    this.addResult('Session Timeout', 'WARN',
                        `Long session lifetime: ${hours.toFixed(1)} hours`);
                } else {
                    this.addResult('Session Timeout', 'PASS',
                        `Reasonable lifetime: ${hours.toFixed(1)} hours`);
                }
            } else if (cookie.expires) {
                const expiry = new Date(cookie.expires);
                const now = new Date();
                const hours = (expiry - now) / (1000 * 60 * 60);
                
                if (hours > 24) {
                    this.addResult('Session Expiry', 'WARN',
                        `Long expiry: ${hours.toFixed(1)} hours`);
                } else if (hours > 0) {
                    this.addResult('Session Expiry', 'PASS',
                        `Reasonable expiry: ${hours.toFixed(1)} hours`);
                }
            }
        }

        // Check for sliding expiration
        this.addResult('Sliding Expiration', 'INFO',
            'Server-side timeout configuration cannot be tested externally');
    }

    // Phase 7: Session Storage Security
    async phase7_StorageSecurity() {
        // Check response for client-side storage hints
        const response = await this.makeRequest('/');
        
        // Look for localStorage/sessionStorage usage
        if (response.body.includes('localStorage.setItem') && 
            response.body.includes('token')) {
            this.addResult('Client Storage', 'WARN',
                'Tokens stored in localStorage - vulnerable to XSS');
            this.discoveredData.vulnerabilities.push({
                type: 'token_in_localstorage',
                severity: 'MEDIUM'
            });
        }

        if (response.body.includes('sessionStorage.setItem') &&
            response.body.includes('token')) {
            this.addResult('Client Storage', 'INFO',
                'Tokens in sessionStorage - slightly better than localStorage');
        }

        // Check for JWT in response
        const jwtPattern = /eyJ[a-zA-Z0-9_-]+\.eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g;
        const jwts = response.body.match(jwtPattern);
        
        if (jwts) {
            this.addResult('JWT Exposure', 'WARN',
                `${jwts.length} JWT(s) found in response body`);
            this.discoveredData.tokens.push(...jwts);
            
            // Analyze JWT
            for (const jwt of jwts.slice(0, 2)) {
                await this.analyzeJWT(jwt);
            }
        }
    }

    async analyzeJWT(jwt) {
        try {
            const parts = jwt.split('.');
            const header = JSON.parse(Buffer.from(parts[0], 'base64').toString());
            const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());

            // Check algorithm
            if (header.alg === 'none' || header.alg === 'HS256') {
                this.addResult('JWT Algorithm', 'WARN',
                    `Weak algorithm: ${header.alg}`);
            }

            // Check for sensitive data in payload
            const sensitiveKeys = ['password', 'secret', 'ssn', 'credit'];
            for (const key of sensitiveKeys) {
                if (Object.keys(payload).some(k => k.toLowerCase().includes(key))) {
                    this.addResult('JWT Content', 'FAIL',
                        'JWT contains potentially sensitive data');
                    break;
                }
            }

            // Check expiration
            if (payload.exp) {
                const expDate = new Date(payload.exp * 1000);
                const now = new Date();
                const hours = (expDate - now) / (1000 * 60 * 60);
                
                if (hours > 168) { // 1 week
                    this.addResult('JWT Expiry', 'WARN',
                        `Very long JWT lifetime: ${(hours/24).toFixed(1)} days`);
                }
            } else {
                this.addResult('JWT Expiry', 'FAIL',
                    'JWT has no expiration - tokens never expire!');
            }
        } catch (e) {
            // Invalid JWT format
        }
    }

    // Phase 8: Recursive Testing
    async phase8_RecursiveTesting() {
        // Use discovered vulnerabilities for deeper testing
        
        // Test discovered auth endpoints
        for (const endpoint of this.discoveredData.authEndpoints.slice(0, 5)) {
            await this.testAuthEndpoint(endpoint);
        }

        // Generate attack chains
        await this.generateAttackChains();

        // Calculate security score
        this.calculateSecurityScore();
    }

    async testAuthEndpoint(endpoint) {
        // Test for brute force protection
        let blocked = false;
        
        for (let i = 0; i < 10; i++) {
            const response = await this.makeRequest(endpoint.path, 'POST', {
                'Content-Type': 'application/json'
            }, JSON.stringify({ username: 'test', password: 'wrong' + i }));

            if (response.statusCode === 429) {
                blocked = true;
                break;
            }
        }

        if (blocked) {
            this.addResult(`Brute Force Protection (${endpoint.path})`, 'PASS',
                'Rate limiting active');
        } else {
            this.addResult(`Brute Force Protection (${endpoint.path})`, 'WARN',
                'No rate limiting after 10 attempts');
        }
    }

    async generateAttackChains() {
        const chains = [];

        // Chain 1: Session Fixation → Account Takeover
        if (this.discoveredData.vulnerabilities.some(v => v.type === 'session_fixation')) {
            chains.push({
                name: 'Session Fixation → Account Takeover',
                severity: 'CRITICAL',
                steps: [
                    'Attacker obtains valid session ID',
                    'Attacker tricks victim to authenticate with that session',
                    'Session ID remains same after authentication',
                    'Attacker uses same session ID to access victim account'
                ]
            });
        }

        // Chain 2: Missing HttpOnly → XSS → Session Theft
        if (this.discoveredData.vulnerabilities.some(v => v.type === 'missing_httponly')) {
            chains.push({
                name: 'XSS → Session Theft',
                severity: 'HIGH',
                steps: [
                    'Session cookie missing HttpOnly flag',
                    'XSS vulnerability in application',
                    'Attacker injects script to steal document.cookie',
                    'Session ID exfiltrated to attacker server'
                ]
            });
        }

        // Chain 3: Weak Tokens → Brute Force
        if (this.discoveredData.vulnerabilities.some(v => v.type === 'low_token_entropy' || v.type === 'sequential_tokens')) {
            chains.push({
                name: 'Token Prediction → Mass Account Takeover',
                severity: 'CRITICAL',
                steps: [
                    'Session tokens are predictable/sequential',
                    'Attacker analyzes token pattern',
                    'Attacker generates valid session tokens',
                    'Mass compromise of user accounts'
                ]
            });
        }

        for (const chain of chains) {
            this.addResult(`Attack Chain: ${chain.name}`, 'FAIL',
                `${chain.severity}: ${chain.steps.length} steps to compromise`);
        }

        if (chains.length === 0) {
            this.addResult('Attack Chain Analysis', 'PASS',
                'No obvious session attack chains identified');
        }
    }

    calculateSecurityScore() {
        const critical = this.discoveredData.vulnerabilities.filter(v => v.severity === 'CRITICAL').length;
        const high = this.discoveredData.vulnerabilities.filter(v => v.severity === 'HIGH').length;
        const medium = this.discoveredData.vulnerabilities.filter(v => v.severity === 'MEDIUM').length;

        let score = 100;
        score -= critical * 25;
        score -= high * 15;
        score -= medium * 5;
        score = Math.max(0, score);

        this.addResult('Session Security Score', 'INFO',
            `${score}% (${critical} critical, ${high} high, ${medium} medium issues)`);
    }

    async makeRequest(path, method = 'GET', headers = {}, body = null, newSession = false) {
        return new Promise((resolve) => {
            try {
                const options = {
                    hostname: this.target.hostname,
                    port: this.target.port || (this.target.protocol === 'https:' ? 443 : 80),
                    path: path,
                    method: method,
                    timeout: 30000, // Increased to 30 seconds
                    headers: {
                        'User-Agent': 'Session-Security-Test/1.0',
                        'Accept': 'text/html,application/json',
                        ...headers
                    },
                    rejectUnauthorized: false // Allow self-signed certificates
                };

                if (body) {
                    options.headers['Content-Length'] = Buffer.byteLength(body);
                }

                const protocol = this.target.protocol === 'https:' ? https : http;
                const req = protocol.request(options, (res) => {
                    let data = '';
                    res.on('data', chunk => data += chunk);
                    res.on('end', () => {
                        resolve({
                            statusCode: res.statusCode,
                            headers: res.headers,
                            body: data
                        });
                    });
                });

                req.on('error', (error) => {
                    // Return error response instead of failing completely
                    resolve({ 
                        statusCode: 0, 
                        headers: {}, 
                        body: '', 
                        error: error.message,
                        skipped: error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT'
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

                if (body) {
                    req.write(body);
                }
                req.end();
            } catch (error) {
                resolve({ 
                    statusCode: 0, 
                    headers: {}, 
                    body: '', 
                    error: error.message,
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
        console.log('📊 Session Security Test Summary:');
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log(`   🍪 Session Cookies: ${this.discoveredData.sessionCookies.length}`);
        console.log(`   🔑 Tokens Analyzed: ${this.discoveredData.tokens.length}`);
        console.log(`   🔓 Vulnerabilities: ${this.discoveredData.vulnerabilities.length}`);
        console.log('═'.repeat(60));

        return {
            status: failed > 0 ? 'failed' : (warnings > 0 ? 'warning' : 'passed'),
            name: 'Session Security Test',
            description: 'Comprehensive session security testing with intelligent discovery',
            vulnerability_found: failed > 0,
            severity: failed > 0 ? 'high' : (warnings > 0 ? 'medium' : 'low'),
            target: this.target.hostname,
            results: this.results,
            discoveredData: this.discoveredData,
            summary: { passed, failed, warnings },
            duration,
            timestamp: new Date().toISOString()
        };
    }
}

async function runSessionSecurityTest(targetUrl) {
    const test = new SessionSecurityTest();
    return await test.run(targetUrl);
}

module.exports = runSessionSecurityTest;

if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    runSessionSecurityTest(target).then(r => process.exit(r.status === 'failed' ? 1 : 0));
}

