const https = require('https');
const logger = require('../utils/logger');
const http = require('http');

class TechAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      targetUrl: this.targetUrl,
      server: null,
      technologies: [],
      frameworks: [],
      cms: null,
      analytics: [],
      libraries: [],
      errors: []
    };

    try {
      const pageData = await this.fetchPage();
      
      // Analyze headers
      results.server = pageData.headers.server || 'Unknown';
      results.technologies = this.detectTechnologies(pageData.headers, pageData.html);
      
      // Analyze HTML
      results.frameworks = this.detectFrameworks(pageData.html);
      results.cms = this.detectCMS(pageData.html, pageData.headers);
      results.analytics = this.detectAnalytics(pageData.html);
      results.libraries = this.detectLibraries(pageData.html);

    } catch (error) {
      results.errors.push({ type: 'TECH', error: error.message });
    }

    return results;
  }

  fetchPage() {
    return new Promise((resolve, reject) => {
      const url = new URL(this.targetUrl);
      const protocol = url.protocol === 'https:' ? https : http;

      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      };

      const req = protocol.request(options, (res) => {
        let html = '';

        res.on('data', (chunk) => {
          html += chunk;
        });

        res.on('end', () => {
          resolve({
            headers: res.headers,
            html: html,
            statusCode: res.statusCode
          });
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.end();
    });
  }

  detectTechnologies(headers, html) {
    const technologies = [];

    // From headers
    if (headers['x-powered-by']) {
      technologies.push({ name: headers['x-powered-by'], type: 'Backend' });
    }

    // HTTP/2 or HTTP/3
    if (headers[':status']) {
      technologies.push({ name: 'HTTP/2', type: 'Protocol' });
    }

    return technologies;
  }

  detectFrameworks(html) {
    const frameworks = [];
    const patterns = {
      'React': /__REACT|react-root|_reactRoot/i,
      'Vue.js': /__VUE__|v-cloak|data-v-/i,
      'Angular': /ng-version|ng-app|angular/i,
      'Next.js': /__NEXT_DATA__|_next\/static/i,
      'Nuxt.js': /__NUXT__|nuxt/i,
      'Svelte': /__SVELTE/i,
      'jQuery': /jquery/i,
      'Bootstrap': /bootstrap/i,
      'Tailwind': /tailwind/i
    };

    for (const [framework, pattern] of Object.entries(patterns)) {
      if (pattern.test(html)) {
        frameworks.push(framework);
      }
    }

    return frameworks;
  }

  detectCMS(html, headers) {
    const cmsPatterns = {
      'WordPress': /wp-content|wp-includes|wordpress/i,
      'Drupal': /drupal|sites\/default/i,
      'Joomla': /joomla|com_content/i,
      'Shopify': /shopify|cdn\.shopify/i,
      'Wix': /wix\.com|wixstatic/i,
      'Squarespace': /squarespace/i,
      'Magento': /magento|mage\/cookies/i,
      'PrestaShop': /prestashop/i
    };

    for (const [cms, pattern] of Object.entries(cmsPatterns)) {
      if (pattern.test(html)) {
        return cms;
      }
    }

    return null;
  }

  detectAnalytics(html) {
    const analytics = [];
    const patterns = {
      'Google Analytics': /google-analytics\.com|gtag|ga\(/i,
      'Google Tag Manager': /googletagmanager\.com/i,
      'Facebook Pixel': /facebook\.net\/.*\/fbevents/i,
      'Hotjar': /hotjar/i,
      'Mixpanel': /mixpanel/i,
      'Segment': /segment\.com|analytics\.js/i
    };

    for (const [tool, pattern] of Object.entries(patterns)) {
      if (pattern.test(html)) {
        analytics.push(tool);
      }
    }

    return analytics;
  }

  detectLibraries(html) {
    const libraries = [];
    const patterns = {
      'jQuery': /jquery[.-](\d+\.\d+\.\d+)/i,
      'Lodash': /lodash/i,
      'Moment.js': /moment\.js/i,
      'Chart.js': /chart\.js/i,
      'D3.js': /d3\.js|d3\.min/i,
      'Axios': /axios/i
    };

    for (const [lib, pattern] of Object.entries(patterns)) {
      const match = html.match(pattern);
      if (match) {
        libraries.push({
          name: lib,
          version: match[1] || 'Unknown'
        });
      }
    }

    return libraries;
  }
}

module.exports = TechAnalyzer;

