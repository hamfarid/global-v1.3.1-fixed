const dns = require('dns').promises;
const logger = require('../utils/logger');
const https = require('https');
const http = require('http');

class IpAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
    this.hostname = new URL(targetUrl).hostname;
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      hostname: this.hostname,
      ipv4: null,
      ipv6: null,
      geolocation: null,
      isp: null,
      asn: null,
      reverseDns: null,
      errors: []
    };

    try {
      // Get IPv4
      try {
        const addresses = await dns.resolve4(this.hostname);
        results.ipv4 = addresses[0];
      } catch (err) {
        results.errors.push({ type: 'IPv4', error: err.message });
      }

      // Get IPv6
      try {
        const addresses = await dns.resolve6(this.hostname);
        results.ipv6 = addresses[0];
      } catch (err) {
        // IPv6 not always available
      }

      // Reverse DNS
      if (results.ipv4) {
        try {
          const hostnames = await dns.reverse(results.ipv4);
          results.reverseDns = hostnames[0];
        } catch (err) {
          results.errors.push({ type: 'ReverseDNS', error: err.message });
        }
      }

      // Get Geolocation and ISP info from ipapi.co (free API)
      if (results.ipv4) {
        try {
          const geoData = await this.getIpInfo(results.ipv4);
          results.geolocation = {
            country: geoData.country_name,
            city: geoData.city,
            region: geoData.region,
            latitude: geoData.latitude,
            longitude: geoData.longitude
          };
          results.isp = geoData.org;
          results.asn = geoData.asn;
        } catch (err) {
          results.errors.push({ type: 'Geolocation', error: err.message });
        }
      }

    } catch (error) {
      results.errors.push({ type: 'GENERAL', error: error.message });
    }

    return results;
  }

  getIpInfo(ip) {
    return new Promise((resolve, reject) => {
      const url = `https://ipapi.co/${ip}/json/`;
      
      https.get(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.error) {
              reject(new Error(parsed.reason || 'IP API error'));
            } else {
              resolve(parsed);
            }
          } catch (err) {
            reject(err);
          }
        });
      }).on('error', (err) => {
        reject(err);
      });
    });
  }
}

module.exports = IpAnalyzer;

