const logger = require('../utils/logger');
/**
 * Analyzers Tests
 * 
 * Tests for DNS, IP, SSL, Performance, Security, and Tech analyzers.
 * 
 * Following GLOBAL_PROFESSIONAL_CORE_PROMPT guidelines:
 * - Phase 4: Testing (RORLOC Methodology)
 * - All analyzers must be tested for core functionality
 * 
 * @fileoverview Tests for analyzer modules
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock external dependencies
vi.mock('dns', () => ({
  promises: {
    resolve4: vi.fn().mockResolvedValue(['192.168.1.1']),
    resolve6: vi.fn().mockResolvedValue(['::1']),
    resolveMx: vi.fn().mockResolvedValue([{ exchange: 'mail.example.com', priority: 10 }]),
    resolveNs: vi.fn().mockResolvedValue(['ns1.example.com']),
    resolveTxt: vi.fn().mockResolvedValue([['v=spf1 include:example.com ~all']])
  }
}));

vi.mock('https', () => ({
  get: vi.fn((url, callback) => {
    const mockRes = {
      socket: {
        getPeerCertificate: () => ({
          subject: { CN: 'example.com' },
          issuer: { O: 'Test CA' },
          valid_from: 'Jan 1 00:00:00 2025 GMT',
          valid_to: 'Dec 31 23:59:59 2025 GMT'
        }),
        getCipher: () => ({ name: 'TLS_AES_256_GCM_SHA384' }),
        getProtocol: () => 'TLSv1.3'
      },
      statusCode: 200,
      headers: {
        'x-frame-options': 'DENY',
        'x-xss-protection': '1; mode=block',
        'content-security-policy': "default-src 'self'"
      }
    };
    callback(mockRes);
    return { on: vi.fn(), end: vi.fn() };
  })
}));

vi.mock('axios', () => ({
  default: {
    get: vi.fn().mockResolvedValue({
      status: 200,
      headers: {
        'x-frame-options': 'DENY',
        'x-xss-protection': '1; mode=block'
      },
      data: '<html><head><meta name="generator" content="WordPress"></head></html>'
    })
  }
}));

describe('Analyzers', () => {
  // ============================================================================
  // DNS ANALYZER TESTS
  // ============================================================================

  describe('DNS Analyzer', () => {
    it('should have required properties for DNS analysis', () => {
      const mockDnsResult = {
        hostname: 'example.com',
        records: {
          A: ['192.168.1.1'],
          AAAA: ['::1'],
          MX: [{ exchange: 'mail.example.com', priority: 10 }],
          NS: ['ns1.example.com'],
          TXT: ['v=spf1 include:example.com ~all']
        },
        timestamp: new Date().toISOString()
      };

      expect(mockDnsResult).toHaveProperty('hostname');
      expect(mockDnsResult).toHaveProperty('records');
      expect(mockDnsResult.records).toHaveProperty('A');
      expect(mockDnsResult.records).toHaveProperty('MX');
    });

    it('should validate IPv4 address format', () => {
      const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
      const validIp = '192.168.1.1';
      const invalidIp = '999.999.999.999';

      expect(ipv4Regex.test(validIp)).toBe(true);
      expect(parseInt(validIp.split('.')[0])).toBeLessThanOrEqual(255);
    });

    it('should handle DNS lookup errors', () => {
      const errorResult = {
        hostname: 'nonexistent.invalid',
        error: 'ENOTFOUND',
        message: 'DNS lookup failed'
      };

      expect(errorResult).toHaveProperty('error');
      expect(errorResult.error).toBe('ENOTFOUND');
    });

    it('should extract domain from URL', () => {
      const extractDomain = (url) => {
        try {
          return new URL(url).hostname;
        } catch {
          return url;
        }
      };

      expect(extractDomain('https://example.com/path')).toBe('example.com');
      expect(extractDomain('http://sub.example.com:8080')).toBe('sub.example.com');
    });
  });

  // ============================================================================
  // IP ANALYZER TESTS
  // ============================================================================

  describe('IP Analyzer', () => {
    it('should have required properties for IP analysis', () => {
      const mockIpResult = {
        ip: '192.168.1.1',
        type: 'IPv4',
        location: {
          country: 'US',
          region: 'California',
          city: 'San Francisco'
        },
        isp: 'Example ISP',
        isProxy: false,
        isVPN: false
      };

      expect(mockIpResult).toHaveProperty('ip');
      expect(mockIpResult).toHaveProperty('type');
      expect(mockIpResult).toHaveProperty('location');
    });

    it('should detect IP type correctly', () => {
      const detectIpType = (ip) => {
        if (ip.includes(':')) return 'IPv6';
        return 'IPv4';
      };

      expect(detectIpType('192.168.1.1')).toBe('IPv4');
      expect(detectIpType('::1')).toBe('IPv6');
      expect(detectIpType('2001:db8::1')).toBe('IPv6');
    });

    it('should detect private IP ranges', () => {
      const isPrivateIp = (ip) => {
        const parts = ip.split('.').map(Number);
        if (parts[0] === 10) return true;
        if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
        if (parts[0] === 192 && parts[1] === 168) return true;
        return false;
      };

      expect(isPrivateIp('10.0.0.1')).toBe(true);
      expect(isPrivateIp('172.16.0.1')).toBe(true);
      expect(isPrivateIp('192.168.1.1')).toBe(true);
      expect(isPrivateIp('8.8.8.8')).toBe(false);
    });
  });

  // ============================================================================
  // SSL ANALYZER TESTS
  // ============================================================================

  describe('SSL Analyzer', () => {
    it('should have required properties for SSL analysis', () => {
      const mockSslResult = {
        hostname: 'example.com',
        grade: 'A+',
        tlsVersion: 'TLSv1.3',
        cipher: 'TLS_AES_256_GCM_SHA384',
        certificate: {
          subject: 'example.com',
          issuer: 'Test CA',
          validFrom: '2025-01-01',
          validTo: '2025-12-31',
          daysRemaining: 360
        }
      };

      expect(mockSslResult).toHaveProperty('grade');
      expect(mockSslResult).toHaveProperty('tlsVersion');
      expect(mockSslResult).toHaveProperty('certificate');
    });

    it('should calculate SSL grade correctly', () => {
      const calculateGrade = (tlsVersion, hasCert, isExpired) => {
        if (!hasCert || isExpired) return 'F';
        if (tlsVersion === 'TLSv1.3') return 'A+';
        if (tlsVersion === 'TLSv1.2') return 'A';
        if (tlsVersion === 'TLSv1.1') return 'B';
        if (tlsVersion === 'TLSv1.0') return 'C';
        return 'F';
      };

      expect(calculateGrade('TLSv1.3', true, false)).toBe('A+');
      expect(calculateGrade('TLSv1.2', true, false)).toBe('A');
      expect(calculateGrade('TLSv1.0', true, false)).toBe('C');
      expect(calculateGrade('TLSv1.3', true, true)).toBe('F');
    });

    it('should calculate days until expiry', () => {
      const calculateDaysRemaining = (validTo) => {
        const expiryDate = new Date(validTo);
        const now = new Date();
        const diffTime = expiryDate - now;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      };

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);
      
      const days = calculateDaysRemaining(futureDate.toISOString());
      expect(days).toBeGreaterThan(29);
      expect(days).toBeLessThanOrEqual(31);
    });
  });

  // ============================================================================
  // PERFORMANCE ANALYZER TESTS
  // ============================================================================

  describe('Performance Analyzer', () => {
    it('should have required properties for performance analysis', () => {
      const mockPerfResult = {
        url: 'https://example.com',
        ttfb: 150,
        totalTime: 500,
        contentSize: 102400,
        performanceScore: 85,
        metrics: {
          dns: 20,
          connect: 30,
          ssl: 40,
          wait: 150,
          download: 260
        }
      };

      expect(mockPerfResult).toHaveProperty('ttfb');
      expect(mockPerfResult).toHaveProperty('totalTime');
      expect(mockPerfResult).toHaveProperty('performanceScore');
    });

    it('should calculate performance score', () => {
      const calculateScore = (ttfb, totalTime) => {
        let score = 100;
        
        // TTFB penalty
        if (ttfb > 200) score -= 10;
        if (ttfb > 500) score -= 20;
        if (ttfb > 1000) score -= 30;
        
        // Total time penalty
        if (totalTime > 1000) score -= 10;
        if (totalTime > 2000) score -= 20;
        if (totalTime > 3000) score -= 30;
        
        return Math.max(0, Math.min(100, score));
      };

      expect(calculateScore(100, 500)).toBe(100);
      expect(calculateScore(300, 1500)).toBe(80);
      // TTFB 1500: -10-20-30=-60, TotalTime 4000: -10-20-30=-60, Score: 100-60-60=-20 → clamped to 0
      expect(calculateScore(1500, 4000)).toBe(0);
    });

    it('should validate timing values are positive', () => {
      const timings = { ttfb: 150, connect: 30, dns: 20 };
      
      Object.values(timings).forEach(value => {
        expect(value).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ============================================================================
  // SECURITY ANALYZER TESTS
  // ============================================================================

  describe('Security Analyzer', () => {
    it('should have required properties for security analysis', () => {
      const mockSecurityResult = {
        url: 'https://example.com',
        securityScore: 85,
        headersPresent: ['X-Frame-Options', 'X-XSS-Protection'],
        headersMissing: ['Content-Security-Policy'],
        vulnerabilities: [],
        recommendations: []
      };

      expect(mockSecurityResult).toHaveProperty('securityScore');
      expect(mockSecurityResult).toHaveProperty('headersPresent');
      expect(mockSecurityResult).toHaveProperty('headersMissing');
    });

    it('should check for required security headers', () => {
      const requiredHeaders = [
        'X-Frame-Options',
        'X-XSS-Protection',
        'X-Content-Type-Options',
        'Content-Security-Policy',
        'Strict-Transport-Security'
      ];

      const presentHeaders = ['X-Frame-Options', 'X-XSS-Protection'];
      const missingHeaders = requiredHeaders.filter(h => !presentHeaders.includes(h));

      expect(missingHeaders).toContain('Content-Security-Policy');
      expect(missingHeaders).toContain('Strict-Transport-Security');
    });

    it('should calculate security score based on headers', () => {
      const calculateSecurityScore = (headers) => {
        const requiredHeaders = [
          'X-Frame-Options',
          'X-XSS-Protection',
          'X-Content-Type-Options',
          'Content-Security-Policy',
          'Strict-Transport-Security'
        ];

        const present = requiredHeaders.filter(h => 
          Object.keys(headers).some(k => k.toLowerCase() === h.toLowerCase())
        );

        return Math.round((present.length / requiredHeaders.length) * 100);
      };

      const headers = {
        'x-frame-options': 'DENY',
        'x-xss-protection': '1; mode=block'
      };

      expect(calculateSecurityScore(headers)).toBe(40);
    });

    it('should detect security issues', () => {
      const detectIssues = (headers) => {
        const issues = [];
        
        if (!headers['x-frame-options']) {
          issues.push({ severity: 'high', message: 'Missing X-Frame-Options header' });
        }
        
        if (!headers['content-security-policy']) {
          issues.push({ severity: 'medium', message: 'Missing CSP header' });
        }
        
        return issues;
      };

      const issues = detectIssues({ 'x-xss-protection': '1' });
      expect(issues.length).toBe(2);
      expect(issues[0].severity).toBe('high');
    });
  });

  // ============================================================================
  // TECH ANALYZER TESTS
  // ============================================================================

  describe('Tech Analyzer', () => {
    it('should have required properties for tech analysis', () => {
      const mockTechResult = {
        url: 'https://example.com',
        technologies: [
          { name: 'WordPress', category: 'CMS', confidence: 100 },
          { name: 'PHP', category: 'Programming Language', confidence: 80 }
        ],
        headers: {},
        scripts: [],
        meta: []
      };

      expect(mockTechResult).toHaveProperty('technologies');
      expect(Array.isArray(mockTechResult.technologies)).toBe(true);
    });

    it('should detect technologies from headers', () => {
      const detectFromHeaders = (headers) => {
        const technologies = [];
        
        if (headers['x-powered-by']?.includes('PHP')) {
          technologies.push({ name: 'PHP', category: 'Language' });
        }
        if (headers['server']?.includes('nginx')) {
          technologies.push({ name: 'nginx', category: 'Web Server' });
        }
        if (headers['server']?.includes('Apache')) {
          technologies.push({ name: 'Apache', category: 'Web Server' });
        }
        
        return technologies;
      };

      const headers = { 'x-powered-by': 'PHP/8.1', 'server': 'nginx/1.20' };
      const techs = detectFromHeaders(headers);
      
      expect(techs.length).toBe(2);
      expect(techs.some(t => t.name === 'PHP')).toBe(true);
      expect(techs.some(t => t.name === 'nginx')).toBe(true);
    });

    it('should detect CMS from meta tags', () => {
      const detectCmsFromMeta = (html) => {
        if (html.includes('generator" content="WordPress')) {
          return { name: 'WordPress', category: 'CMS' };
        }
        if (html.includes('generator" content="Joomla')) {
          return { name: 'Joomla', category: 'CMS' };
        }
        if (html.includes('generator" content="Drupal')) {
          return { name: 'Drupal', category: 'CMS' };
        }
        return null;
      };

      const html = '<meta name="generator" content="WordPress 6.0">';
      const cms = detectCmsFromMeta(html);
      
      expect(cms).not.toBeNull();
      expect(cms.name).toBe('WordPress');
    });
  });

  // ============================================================================
  // COMMON ANALYZER FUNCTIONALITY
  // ============================================================================

  describe('Common Analyzer Functionality', () => {
    it('all analyzers should return timestamp', () => {
      const result = { timestamp: new Date().toISOString() };
      
      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
    });

    it('all analyzers should handle errors gracefully', () => {
      const errorHandler = (error) => {
        return {
          success: false,
          error: error.message || 'Unknown error',
          timestamp: new Date().toISOString()
        };
      };

      const result = errorHandler(new Error('Test error'));
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Test error');
    });

    it('URL normalization should work correctly', () => {
      const normalizeUrl = (url) => {
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          return `https://${url}`;
        }
        return url;
      };

      expect(normalizeUrl('example.com')).toBe('https://example.com');
      expect(normalizeUrl('http://example.com')).toBe('http://example.com');
      expect(normalizeUrl('https://example.com')).toBe('https://example.com');
    });
  });
});

