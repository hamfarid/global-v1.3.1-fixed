const dns = require('dns').promises;
const logger = require('../utils/logger');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class DnsAnalyzer {
  constructor(targetUrl) {
    this.targetUrl = targetUrl;
    this.hostname = new URL(targetUrl).hostname;
  }

  async analyze() {
    const results = {
      timestamp: new Date().toISOString(),
      hostname: this.hostname,
      records: {},
      nameservers: [],
      errors: []
    };

    try {
      // A Records (IPv4)
      try {
        results.records.A = await dns.resolve4(this.hostname);
      } catch (err) {
        results.errors.push({ type: 'A', error: err.message });
      }

      // AAAA Records (IPv6)
      try {
        results.records.AAAA = await dns.resolve6(this.hostname);
      } catch (err) {
        results.errors.push({ type: 'AAAA', error: err.message });
      }

      // MX Records (Mail)
      try {
        results.records.MX = await dns.resolveMx(this.hostname);
      } catch (err) {
        results.errors.push({ type: 'MX', error: err.message });
      }

      // NS Records (Name Servers)
      try {
        results.records.NS = await dns.resolveNs(this.hostname);
        results.nameservers = results.records.NS;
      } catch (err) {
        results.errors.push({ type: 'NS', error: err.message });
      }

      // TXT Records (SPF, DKIM, DMARC)
      try {
        results.records.TXT = await dns.resolveTxt(this.hostname);
      } catch (err) {
        results.errors.push({ type: 'TXT', error: err.message });
      }

      // CNAME Records
      try {
        results.records.CNAME = await dns.resolveCname(this.hostname);
      } catch (err) {
        // CNAME errors are common for root domains
        if (!err.message.includes('ENODATA')) {
          results.errors.push({ type: 'CNAME', error: err.message });
        }
      }

      // WHOIS Information (if available)
      try {
        const { stdout } = await execAsync(`whois ${this.hostname}`);
        results.whois = this.parseWhois(stdout);
      } catch (err) {
        results.errors.push({ type: 'WHOIS', error: 'WHOIS not available or command not found' });
      }

    } catch (error) {
      results.errors.push({ type: 'GENERAL', error: error.message });
    }

    return results;
  }

  parseWhois(whoisData) {
    const parsed = {
      registrar: null,
      createdDate: null,
      expiryDate: null,
      updatedDate: null
    };

    const lines = whoisData.split('\n');
    
    for (const line of lines) {
      if (line.includes('Registrar:')) {
        parsed.registrar = line.split(':')[1]?.trim();
      }
      if (line.includes('Creation Date:') || line.includes('Created:')) {
        parsed.createdDate = line.split(':')[1]?.trim();
      }
      if (line.includes('Expiry Date:') || line.includes('Expires:')) {
        parsed.expiryDate = line.split(':')[1]?.trim();
      }
      if (line.includes('Updated Date:') || line.includes('Updated:')) {
        parsed.updatedDate = line.split(':')[1]?.trim();
      }
    }

    return parsed;
  }
}

module.exports = DnsAnalyzer;

