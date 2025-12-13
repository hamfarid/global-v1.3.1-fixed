#!/usr/bin/env node

/**
 * Test script for all analyzers
 * Usage: node test-analyzers.js <url>
 * Example: node test-analyzers.js https://google.com
 */

const DnsAnalyzer = require('./analyzers/dns-analyzer');
const IpAnalyzer = require('./analyzers/ip-analyzer');
const SslAnalyzer = require('./analyzers/ssl-analyzer');
const PerformanceAnalyzer = require('./analyzers/performance-analyzer');
const TechAnalyzer = require('./analyzers/tech-analyzer');
const SecurityAnalyzer = require('./analyzers/security-analyzer');

const targetUrl = process.argv[2] || 'https://google.com';

console.log('\n╔══════════════════════════════════════════════════════════════╗');
console.log('║                                                              ║');
console.log('║      🔍 Testing All Analyzers - Ultimate Dashboard 🔍       ║');
console.log('║                                                              ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');
console.log(`🎯 Target URL: ${targetUrl}\n`);

async function testAllAnalyzers() {
  const results = {
    timestamp: new Date().toISOString(),
    targetUrl: targetUrl,
    dns: null,
    ip: null,
    ssl: null,
    performance: null,
    technology: null,
    security: null,
    errors: []
  };

  // Test DNS Analyzer
  console.log('🌐 Testing DNS Analyzer...');
  try {
    const dnsAnalyzer = new DnsAnalyzer(targetUrl);
    results.dns = await dnsAnalyzer.analyze();
    console.log('✅ DNS Analysis completed');
    console.log(`   - Hostname: ${results.dns.hostname}`);
    console.log(`   - IPv4: ${results.dns.records.A?.join(', ') || 'N/A'}`);
    console.log(`   - IPv6: ${results.dns.records.AAAA?.join(', ') || 'N/A'}`);
  } catch (error) {
    console.log('❌ DNS Analysis failed:', error.message);
    results.errors.push({ analyzer: 'DNS', error: error.message });
  }

  // Test IP Analyzer
  console.log('\n📍 Testing IP Analyzer...');
  try {
    const ipAnalyzer = new IpAnalyzer(targetUrl);
    results.ip = await ipAnalyzer.analyze();
    console.log('✅ IP Analysis completed');
    console.log(`   - IPv4: ${results.ip.ipv4 || 'N/A'}`);
    console.log(`   - Location: ${results.ip.geolocation?.city || 'N/A'}, ${results.ip.geolocation?.country || 'N/A'}`);
    console.log(`   - ISP: ${results.ip.isp || 'N/A'}`);
  } catch (error) {
    console.log('❌ IP Analysis failed:', error.message);
    results.errors.push({ analyzer: 'IP', error: error.message });
  }

  // Test SSL Analyzer
  console.log('\n🔒 Testing SSL Analyzer...');
  try {
    const sslAnalyzer = new SslAnalyzer(targetUrl);
    results.ssl = await sslAnalyzer.analyze();
    console.log('✅ SSL Analysis completed');
    console.log(`   - Grade: ${results.ssl.grade || 'N/A'}`);
    console.log(`   - TLS Version: ${results.ssl.tlsVersion || 'N/A'}`);
    console.log(`   - Days Remaining: ${results.ssl.certificate?.daysRemaining || 'N/A'}`);
  } catch (error) {
    console.log('❌ SSL Analysis failed:', error.message);
    results.errors.push({ analyzer: 'SSL', error: error.message });
  }

  // Test Performance Analyzer
  console.log('\n⚡ Testing Performance Analyzer...');
  try {
    const performanceAnalyzer = new PerformanceAnalyzer(targetUrl);
    results.performance = await performanceAnalyzer.analyze();
    console.log('✅ Performance Analysis completed');
    console.log(`   - TTFB: ${results.performance.ttfb}ms`);
    console.log(`   - Total Time: ${results.performance.totalTime}ms`);
    console.log(`   - CDN: ${results.performance.cdn || 'None'}`);
    console.log(`   - Performance Score: ${results.performance.performanceScore}/100`);
  } catch (error) {
    console.log('❌ Performance Analysis failed:', error.message);
    results.errors.push({ analyzer: 'Performance', error: error.message });
  }

  // Test Technology Analyzer
  console.log('\n🛠️  Testing Technology Analyzer...');
  try {
    const techAnalyzer = new TechAnalyzer(targetUrl);
    results.technology = await techAnalyzer.analyze();
    console.log('✅ Technology Analysis completed');
    console.log(`   - Server: ${results.technology.server || 'Unknown'}`);
    console.log(`   - Frameworks: ${results.technology.frameworks.join(', ') || 'None detected'}`);
    console.log(`   - CMS: ${results.technology.cms || 'None detected'}`);
  } catch (error) {
    console.log('❌ Technology Analysis failed:', error.message);
    results.errors.push({ analyzer: 'Technology', error: error.message });
  }

  // Test Security Analyzer
  console.log('\n🔐 Testing Security Analyzer...');
  try {
    const securityAnalyzer = new SecurityAnalyzer(targetUrl);
    results.security = await securityAnalyzer.analyze();
    console.log('✅ Security Analysis completed');
    console.log(`   - Security Score: ${results.security.securityScore}/100`);
    console.log(`   - Recommendations: ${results.security.recommendations.length}`);
  } catch (error) {
    console.log('❌ Security Analysis failed:', error.message);
    results.errors.push({ analyzer: 'Security', error: error.message });
  }

  // Calculate Overall Score
  let scoreCount = 0;
  let scoreSum = 0;

  if (results.ssl && results.ssl.grade) {
    const gradeScores = { 'A+': 100, 'A': 95, 'B': 85, 'C': 75, 'D': 65, 'F': 50 };
    scoreSum += gradeScores[results.ssl.grade] || 50;
    scoreCount++;
  }

  if (results.performance && results.performance.performanceScore) {
    scoreSum += results.performance.performanceScore;
    scoreCount++;
  }

  if (results.security && results.security.securityScore) {
    scoreSum += results.security.securityScore;
    scoreCount++;
  }

  results.overallScore = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;

  // Summary
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                      📊 SUMMARY                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');
  console.log(`🎯 Overall Score: ${results.overallScore}/100`);
  console.log(`✅ Successful Analyzers: ${6 - results.errors.length}/6`);
  console.log(`❌ Failed Analyzers: ${results.errors.length}/6`);

  if (results.errors.length > 0) {
    console.log('\n⚠️  Errors:');
    results.errors.forEach(err => {
      console.log(`   - ${err.analyzer}: ${err.error}`);
    });
  }

  console.log('\n✨ Test completed!\n');
}

testAllAnalyzers().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});

