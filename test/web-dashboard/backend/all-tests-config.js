/**
 * Complete list of all 69 tests
 * Non-destructive: 66 tests
 * Destructive: 3 tests
 * 
 * NEW: Intelligent Data-Gathering Tests (5)
 * These tests discover information and use it for recursive deeper testing
 */

module.exports = [
    // ========== SECURITY TESTS (17) ==========

    // Basic Security
    { id: 'basic-security', name: '✅ Basic Security Test', category: 'security', path: 'security-tests/basic-security-test.js', isDestructive: false },

    // Advanced Security (8)
    { id: 'xss-test', name: 'XSS Detection Test', category: 'security-advanced', path: 'security-tests/advanced/xss-test.js', isDestructive: false },
    { id: 'csrf-test', name: 'CSRF Protection Test', category: 'security-advanced', path: 'security-tests/advanced/csrf-test.js', isDestructive: false },
    { id: 'cors-test', name: 'CORS Configuration Test', category: 'security-advanced', path: 'security-tests/advanced/cors-test.js', isDestructive: false },
    { id: 'jwt-security', name: 'JWT Security Best Practices Test', category: 'security-advanced', path: 'security-tests/advanced/jwt-security-test.js', isDestructive: false },
    { id: 'security-headers', name: 'Security Headers Best Practices Test', category: 'security-advanced', path: 'security-tests/advanced/security-headers-test.js', isDestructive: false },
    { id: 'session-test', name: 'Session Management Test', category: 'security-advanced', path: 'security-tests/advanced/session-test.js', isDestructive: false },
    { id: 'api-rate-limit', name: 'API Rate Limiting Test', category: 'security-advanced', path: 'security-tests/advanced/api-rate-limit-test.js', isDestructive: false },
    { id: 'authorization-rbac', name: 'Authorization / RBAC Test', category: 'security-advanced', path: 'security-tests/advanced/authorization-rbac-test.js', isDestructive: false },

    // Session Hijacking & Token Security (3)
    { id: 'session-hijacking', name: '🔐 Session Hijacking Test', category: 'security-advanced', path: 'security-tests/advanced/session-hijacking-test.js', isDestructive: false },
    { id: 'token-theft-detection', name: '🛡️ Token Theft Detection Test', category: 'security-advanced', path: 'security-tests/advanced/token-theft-detection-test.js', isDestructive: false },
    { id: 'cookie-security-audit', name: '🍪 Cookie Security Audit Test', category: 'security-advanced', path: 'security-tests/advanced/cookie-security-audit-test.js', isDestructive: false },

    // Input & Injection Security (3)
    { id: 'input-sanitization', name: '💉 Input Sanitization & Injection Test', category: 'security-advanced', path: 'security-tests/advanced/input-sanitization-test.js', isDestructive: false },
    { id: 'file-upload-security', name: '📁 File Upload Security Test', category: 'security-advanced', path: 'security-tests/advanced/file-upload-security-test.js', isDestructive: false },
    { id: 'information-disclosure', name: '🔍 Information Disclosure Test', category: 'security-advanced', path: 'security-tests/advanced/information-disclosure-test.js', isDestructive: false },

    // Additional Security Tests (3) - NEW
    { id: 'clickjacking-protection', name: '🖱️ Clickjacking Protection Test', category: 'security-advanced', path: 'security-tests/advanced/clickjacking-protection-test.js', isDestructive: false },
    { id: 'http-method-override', name: '🔄 HTTP Method Override Test', category: 'security-advanced', path: 'security-tests/advanced/http-method-override-test.js', isDestructive: false },
    { id: 'password-policy', name: '🔐 Password Policy Strength Test', category: 'security-advanced', path: 'security-tests/advanced/password-policy-test.js', isDestructive: false },

    // Extended Security Tests (5) - COMPREHENSIVE
    { id: 'ssl-certificate', name: '🔐 SSL/TLS Certificate Security Test', category: 'security-advanced', path: 'security-tests/advanced/ssl-certificate-test.js', isDestructive: false },
    { id: 'dns-security', name: '🌐 DNS Security Test', category: 'security-advanced', path: 'security-tests/advanced/dns-security-test.js', isDestructive: false },
    { id: 'security-headers-full', name: '🛡️ Security Headers Full Test', category: 'security-advanced', path: 'security-tests/advanced/security-headers-test.js', isDestructive: false },
    { id: 'xss-prevention', name: '💉 XSS Prevention Test', category: 'security-advanced', path: 'security-tests/advanced/xss-prevention-test.js', isDestructive: false },
    { id: 'cors-policy', name: '🔒 CORS Policy Test', category: 'security-advanced', path: 'security-tests/advanced/cors-policy-test.js', isDestructive: false },

    // ========== NEW INTELLIGENT TESTS (6) - Session 4 ==========
    // These tests gather data from the target and use it for recursive deeper testing
    { id: 'rag-test', name: '🤖 RAG/AI Security Test', category: 'security-advanced', path: 'security-tests/advanced/rag-test.js', isDestructive: false },
    { id: 'middleware-test', name: '🔧 Middleware Security Test', category: 'security-advanced', path: 'security-tests/advanced/middleware-test.js', isDestructive: false },
    { id: 'docker-test', name: '🐳 Docker Security Test', category: 'security-advanced', path: 'security-tests/advanced/docker-test.js', isDestructive: false },
    { id: 'redis-test', name: '🔴 Redis Security Test', category: 'security-advanced', path: 'security-tests/advanced/redis-test.js', isDestructive: false },
    { id: 'session-security-test', name: '🔐 Session Security Test', category: 'security-advanced', path: 'security-tests/advanced/session-security-test.js', isDestructive: false },

    // Scanning Tools (4)
    { id: 'nmap-test', name: '🔍 Nmap Port Scan', category: 'security', path: 'security-tests/nmap-test.js', isDestructive: false },
    { id: 'nikto-test', name: '🔍 Nikto Web Server Scan', category: 'security', path: 'security-tests/nikto-test.js', isDestructive: false },
    { id: 'nuclei-test', name: '🔬 Nuclei Template Scan', category: 'security', path: 'security-tests/nuclei-test.js', isDestructive: false },
    { id: 'rustscan-test', name: '⚡ RustScan Fast Port Scan', category: 'security', path: 'security-tests/rustscan-test.js', isDestructive: false },

    // Database (2)
    { id: 'sqlmap-test', name: '💉 SQLMap SQL Injection Test', category: 'security', path: 'security-tests/sqlmap-test.js', isDestructive: false },
    { id: 'database-penetration', name: 'Database Penetration Test', category: 'security', path: 'security-tests/database-penetration-test.js', isDestructive: false },

    // ========== RECONNAISSANCE TESTS (11) ==========
    { id: 'dnsenum-test', name: '🔍 DNSEnum Comprehensive Test', category: 'recon', path: 'recon-tests/dnsenum-test.js', isDestructive: false },
    { id: 'amass-test', name: '🔍 OWASP Amass Subdomain Enumeration', category: 'recon', path: 'recon-tests/amass-test.js', isDestructive: false },
    { id: 'sublist3r-test', name: '🔍 Sublist3r Subdomain Enumeration', category: 'recon', path: 'recon-tests/sublist3r-test.js', isDestructive: false },
    { id: 'theharvester-test', name: '🕵️ theHarvester OSINT', category: 'recon', path: 'recon-tests/theharvester-test.js', isDestructive: false },
    { id: 'whatweb-test', name: '🔎 WhatWeb Fingerprinting', category: 'recon', path: 'recon-tests/whatweb-test.js', isDestructive: false },
    { id: 'wafw00f-test', name: '🛡️ Wafw00f WAF Detection', category: 'recon', path: 'recon-tests/wafw00f-test.js', isDestructive: false },
    { id: 'wpscan-test', name: '🔍 WPScan WordPress Security', category: 'recon', path: 'recon-tests/wpscan-test.js', isDestructive: false },
    { id: 'dirb-test', name: '📁 Dirb Directory Scan', category: 'recon', path: 'recon-tests/dirb-test.js', isDestructive: false },
    { id: 'gobuster-test', name: '🔨 Gobuster Brute Force', category: 'recon', path: 'recon-tests/gobuster-test.js', isDestructive: false },
    { id: 'ffuf-test', name: '⚡ FFuf Fast Fuzzing', category: 'recon', path: 'recon-tests/ffuf-test.js', isDestructive: false },
    { id: 'retirejs-test', name: '📚 Retire.js JS Vulnerabilities', category: 'recon', path: 'recon-tests/retirejs-test.js', isDestructive: false },

    // ========== ADVANCED TESTS (3) ==========
    { id: 'dns-test', name: 'DNS Security Test', category: 'advanced', path: 'advanced-tests/dns-test.js', isDestructive: false },
    { id: 'email-security-test', name: 'Email Security Test (SPF/DKIM/DMARC)', category: 'advanced', path: 'advanced-tests/email-security-test.js', isDestructive: false },
    { id: 'ssl-test', name: 'SSL/TLS Security Test', category: 'advanced', path: 'advanced-tests/ssl-test.js', isDestructive: false },

    // ========== PERFORMANCE TESTS (4) ==========
    { id: 'basic-performance', name: '✅ Basic Performance Test', category: 'performance', path: 'performance-tests/basic-performance-test.js', isDestructive: false },
    { id: 'database-performance', name: 'Database Performance Test', category: 'performance', path: 'performance-tests/database-performance-test.js', isDestructive: false },
    { id: 'cdn-performance', name: 'CDN Performance Test', category: 'performance', path: 'performance-tests/cdn-performance-test.js', isDestructive: false },
    { id: 'memory-profiling', name: 'Memory Profiling Test', category: 'performance', path: 'performance-tests/memory-profiling-test.js', isDestructive: false },

    // ========== K6 LOAD TESTS (6) ==========
    { id: 'k6-smoke', name: 'k6: Smoke Test', category: 'load', path: 'k6/scenarios/smoke-test.js', isDestructive: false },
    { id: 'k6-load', name: 'k6: Load Test', category: 'load', path: 'k6/scenarios/load-test.js', isDestructive: false },
    { id: 'k6-stress', name: 'k6: Stress Test', category: 'load', path: 'k6/scenarios/stress-test.js', isDestructive: false },
    { id: 'k6-spike', name: 'k6: Spike Test', category: 'load', path: 'k6/scenarios/spike-test.js', isDestructive: false },
    { id: 'k6-soak', name: 'k6: Soak Test (Long-Running)', category: 'load', path: 'k6/scenarios/soak-test.js', isDestructive: false },
    { id: 'k6-backend-api', name: 'k6: Backend API Per-Endpoint Test', category: 'load', path: 'k6/scenarios/backend-api-test.js', isDestructive: false },

    // ========== NUCLEI TESTS (3) ==========
    { id: 'nuclei-basic', name: '🔍 Nuclei: Basic Vulnerability Scan', category: 'nuclei', path: 'nuclei-tests/basic-nuclei-scan.js', isDestructive: false },
    { id: 'nuclei-advanced', name: '🔍 Nuclei: Advanced Vulnerability Scan', category: 'nuclei', path: 'nuclei-tests/advanced-nuclei-scan.js', isDestructive: false },
    { id: 'nuclei-custom', name: '🔍 Nuclei: Custom Templates Scan', category: 'nuclei', path: 'nuclei-tests/custom-templates-scan.js', isDestructive: false },

    // ========== ZAP TESTS (1) ==========
    { id: 'zap-basic', name: '🔍 OWASP ZAP: Basic Security Scan', category: 'zap', path: 'zap-tests/basic-zap-scan.js', isDestructive: false },

    // ========== NMAP TESTS (1) ==========
    { id: 'nmap-network', name: '🌐 Nmap: Network & Port Scan', category: 'network', path: 'nmap-tests/network-port-scan.js', isDestructive: false },

    // ========== SQLMAP TESTS (1) ==========
    { id: 'sqlmap-injection', name: '💉 SQLMap: SQL Injection Scan', category: 'sqlmap', path: 'sqlmap-tests/sql-injection-scan.js', isDestructive: false },

    // ========== KISMET TESTS (1) ==========
    { id: 'kismet-wireless', name: '📡 Kismet: Wireless Network Scan', category: 'wireless', path: 'kismet-tests/wireless-network-scan.js', isDestructive: false },

    // ========== E2E TESTS (4) ==========
    { id: 'playwright-home', name: 'Playwright: Home Page Test', category: 'e2e', path: 'playwright/tests/home.spec.js', isDestructive: false },
    { id: 'playwright-api', name: 'Playwright: API Test', category: 'e2e', path: 'playwright/tests/api.spec.js', isDestructive: false },
    { id: 'playwright-console', name: 'Playwright: Console Errors Test', category: 'e2e', path: 'playwright/tests/console-errors.spec.js', isDestructive: false },
    { id: 'playwright-dashboard', name: 'Playwright: Dashboard Flow Test', category: 'e2e', path: 'playwright/tests/dashboard-flow.spec.js', isDestructive: false },

    // ========== ACCESSIBILITY TESTS (1) ==========
    { id: 'playwright-a11y', name: 'Playwright: Accessibility Test', category: 'accessibility', path: 'playwright/tests/accessibility.spec.js', isDestructive: false },

    // ========== DESTRUCTIVE TESTS (3) ==========
    { id: 'password-brute-force', name: 'Password Brute Force Test', category: 'destructive', path: 'security-tests/password-brute-force-test.js', isDestructive: true },
    { id: 'username-enumeration', name: 'Username Enumeration Test', category: 'destructive', path: 'security-tests/username-enumeration-test.js', isDestructive: true },
    { id: 'k6-destructive', name: '💣 K6 Destructive Test', category: 'destructive', path: 'k6/scenarios/destructive-test.js', isDestructive: true }
];

// Total: 70 tests
// Non-destructive: 67 tests
// Destructive: 3 tests
// 
// NEW TESTS ADDED (Session 1):
// - Session Hijacking Test (comprehensive session security)
// - Token Theft Detection Test (anomaly detection)
// - Cookie Security Audit Test (cookie attribute analysis)
//
// NEW TESTS ADDED (Session 2):
// - Input Sanitization & Injection Test (SQL, NoSQL, Command, LDAP, XXE, SSTI, Path Traversal)
// - File Upload Security Test (unrestricted upload, MIME bypass, extension bypass)
// - Information Disclosure Test (server version, debug mode, source code, VCS exposure)
//
// NEW TESTS ADDED (Session 3):
// - Clickjacking Protection Test (X-Frame-Options, CSP frame-ancestors, frame busting)
// - HTTP Method Override Test (verb tampering, TRACE/TRACK, method tunneling)
// - Password Policy Strength Test (complexity, lockout, rate limiting, 2FA)
//
// NEW TESTS ADDED (Session 4) - INTELLIGENT DATA GATHERING:
// All these tests gather information from the target and use it for recursive deeper testing
// - DNSEnum Comprehensive Test (DNS enumeration with 4 phases: discovery, deep analysis, targeted testing, correlation)
// - RAG/AI Security Test (AI endpoint discovery, prompt injection, data leakage, context manipulation)
// - Middleware Security Test (framework detection, auth bypass, rate limiting, body parser, session security)
// - Docker Security Test (API exposure, registry security, container escape, network security)
// - Redis Security Test (instance discovery, auth testing, data exposure, command injection, config security)
// - Session Security Test (8 phases: session discovery, fixation, token analysis, hijacking prevention, 
//                          concurrent sessions, timeout, storage security, recursive testing)

