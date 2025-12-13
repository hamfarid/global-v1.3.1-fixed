const https = require('https');
const logger = require('../utils/logger');
const http = require('http');

class PerformanceAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      targetUrl: this.targetUrl,
      ttfb: null,
      totalTime: null,
      dnsTime: null,
      tcpTime: null,
      tlsTime: null,
      downloadTime: null,
      responseSize: 0,
      statusCode: null,
      headers: {},
      cdn: null,
      errors: []
    };

    try {
      const perfData = await this.measurePerformance();
      
      results.ttfb = perfData.ttfb;
      results.totalTime = perfData.totalTime;
      results.dnsTime = perfData.dnsTime;
      results.tcpTime = perfData.tcpTime;
      results.tlsTime = perfData.tlsTime;
      results.downloadTime = perfData.downloadTime;
      results.responseSize = perfData.responseSize;
      results.statusCode = perfData.statusCode;
      results.headers = perfData.headers;
      
      // Detect CDN
      results.cdn = this.detectCdn(perfData.headers);
      
      // Calculate performance score
      results.performanceScore = this.calculatePerformanceScore(perfData);

    } catch (error) {
      results.errors.push({ type: 'PERFORMANCE', error: error.message });
    }

    return results;
  }

  measurePerformance() {
    return new Promise((resolve, reject) => {
      const url = new URL(this.targetUrl);
      const protocol = url.protocol === 'https:' ? https : http;
      
      const timings = {
        start: Date.now(),
        dnsStart: null,
        dnsEnd: null,
        tcpStart: null,
        tcpEnd: null,
        tlsStart: null,
        tlsEnd: null,
        firstByteStart: null,
        firstByteEnd: null,
        downloadStart: null,
        downloadEnd: null
      };

      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: 'GET',
        headers: {
          'User-Agent': 'Ultimate-Testing-Dashboard/1.0'
        }
      };

      timings.dnsStart = Date.now();
      
      const req = protocol.request(options, (res) => {
        timings.firstByteEnd = Date.now();
        timings.downloadStart = Date.now();
        
        let data = '';
        let size = 0;

        res.on('data', (chunk) => {
          size += chunk.length;
          data += chunk;
        });

        res.on('end', () => {
          timings.downloadEnd = Date.now();
          
          const result = {
            ttfb: timings.firstByteEnd - timings.start,
            totalTime: timings.downloadEnd - timings.start,
            dnsTime: timings.dnsEnd ? timings.dnsEnd - timings.dnsStart : 0,
            tcpTime: timings.tcpEnd ? timings.tcpEnd - timings.tcpStart : 0,
            tlsTime: timings.tlsEnd ? timings.tlsEnd - timings.tlsStart : 0,
            downloadTime: timings.downloadEnd - timings.downloadStart,
            responseSize: size,
            statusCode: res.statusCode,
            headers: res.headers
          };

          resolve(result);
        });
      });

      req.on('socket', (socket) => {
        socket.on('lookup', () => {
          timings.dnsEnd = Date.now();
          timings.tcpStart = Date.now();
        });

        socket.on('connect', () => {
          timings.tcpEnd = Date.now();
          if (options.port === 443) {
            timings.tlsStart = Date.now();
          }
        });

        socket.on('secureConnect', () => {
          timings.tlsEnd = Date.now();
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.end();
    });
  }

  detectCdn(headers) {
    const cdnHeaders = {
      'cf-ray': 'Cloudflare',
      'x-amz-cf-id': 'Amazon CloudFront',
      'x-akamai-transformed': 'Akamai',
      'x-cache': 'Generic CDN',
      'x-cdn': 'Generic CDN',
      'server': headers.server
    };

    for (const [header, cdn] of Object.entries(cdnHeaders)) {
      if (headers[header]) {
        if (header === 'server' && headers.server) {
          if (headers.server.toLowerCase().includes('cloudflare')) return 'Cloudflare';
          if (headers.server.toLowerCase().includes('akamai')) return 'Akamai';
        }
        return cdn;
      }
    }

    return null;
  }

  calculatePerformanceScore(perfData) {
    let score = 100;

    // TTFB scoring
    if (perfData.ttfb > 1000) score -= 30;
    else if (perfData.ttfb > 500) score -= 15;
    else if (perfData.ttfb > 200) score -= 5;

    // Total time scoring
    if (perfData.totalTime > 3000) score -= 20;
    else if (perfData.totalTime > 2000) score -= 10;
    else if (perfData.totalTime > 1000) score -= 5;

    return Math.max(0, Math.min(100, score));
  }
}

module.exports = PerformanceAnalyzer;

