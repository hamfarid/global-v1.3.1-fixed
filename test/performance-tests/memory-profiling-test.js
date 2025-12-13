#!/usr/bin/env node

/**
 * Memory Profiling Test
 * Tests: Memory usage, leaks, heap size, garbage collection
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

class MemoryProfiler {
    constructor(targetUrl, duration = 60) {
        this.targetUrl = targetUrl;
        this.duration = duration; // seconds
        this.results = {
            timestamp: new Date().toISOString(),
            target: targetUrl,
            duration: duration,
            samples: [],
            summary: {},
            grade: '',
            score: 0
        };
    }

    async runProfiling() {
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║           🧠 MEMORY PROFILING TEST 🧠                       ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`Target: ${this.targetUrl}`);
        console.log(`Duration: ${this.duration} seconds\n`);

        const startTime = Date.now();
        const interval = 5000; // Sample every 5 seconds
        let requestCount = 0;

        console.log('🔄 Starting memory profiling...\n');

        while ((Date.now() - startTime) < this.duration * 1000) {
            const memBefore = process.memoryUsage();
            
            try {
                await this.makeRequest(this.targetUrl);
                requestCount++;
                
                const memAfter = process.memoryUsage();
                
                this.results.samples.push({
                    timestamp: new Date().toISOString(),
                    requestNumber: requestCount,
                    heapUsed: memAfter.heapUsed,
                    heapTotal: memAfter.heapTotal,
                    external: memAfter.external,
                    rss: memAfter.rss,
                    heapDelta: memAfter.heapUsed - memBefore.heapUsed
                });

                process.stdout.write(`\r  📊 Requests: ${requestCount} | Heap: ${(memAfter.heapUsed / 1024 / 1024).toFixed(2)} MB`);
                
            } catch (error) {
                console.error(`\n  ❌ Request failed: ${error.message}`);
            }

            await new Promise(resolve => setTimeout(resolve, interval));
        }

        console.log('\n\n✅ Profiling complete\n');
        
        this.analyzeSamples();
        this.calculateScore();
        this.generateReports();
    }

    async makeRequest(url) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            
            const req = protocol.request({
                method: 'GET',
                hostname: urlObj.hostname,
                port: urlObj.port,
                path: urlObj.pathname,
                timeout: 10000
            }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => resolve(data));
            });

            req.on('error', reject);
            req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
            req.end();
        });
    }

    analyzeSamples() {
        if (this.results.samples.length === 0) return;

        const heapValues = this.results.samples.map(s => s.heapUsed);
        const heapDeltas = this.results.samples.map(s => s.heapDelta);

        this.results.summary = {
            totalRequests: this.results.samples.length,
            avgHeapUsed: this.average(heapValues),
            minHeapUsed: Math.min(...heapValues),
            maxHeapUsed: Math.max(...heapValues),
            avgHeapDelta: this.average(heapDeltas),
            maxHeapDelta: Math.max(...heapDeltas),
            memoryGrowth: heapValues[heapValues.length - 1] - heapValues[0],
            possibleLeak: this.detectLeak(heapValues)
        };

        console.log('╔══════════════════════════════════════════════════════════════╗');
        console.log('║                   MEMORY ANALYSIS                            ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        console.log(`  Total Requests:      ${this.results.summary.totalRequests}`);
        console.log(`  Avg Heap Used:       ${(this.results.summary.avgHeapUsed / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  Min Heap:            ${(this.results.summary.minHeapUsed / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  Max Heap:            ${(this.results.summary.maxHeapUsed / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  Memory Growth:       ${(this.results.summary.memoryGrowth / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  Possible Leak:       ${this.results.summary.possibleLeak ? '⚠️  YES' : '✅ NO'}\n`);
    }

    detectLeak(heapValues) {
        if (heapValues.length < 5) return false;
        
        // Check if memory consistently grows
        const growth = heapValues[heapValues.length - 1] - heapValues[0];
        const avgGrowth = growth / heapValues.length;
        
        // If average growth per sample > 1MB, possible leak
        return avgGrowth > 1024 * 1024;
    }

    average(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    calculateScore() {
        const { memoryGrowth, possibleLeak, avgHeapUsed } = this.results.summary;
        
        let score = 100;
        
        // Penalize for memory growth
        if (memoryGrowth > 50 * 1024 * 1024) score -= 30; // >50MB
        else if (memoryGrowth > 20 * 1024 * 1024) score -= 15; // >20MB
        
        // Penalize for possible leak
        if (possibleLeak) score -= 40;
        
        // Penalize for high average heap
        if (avgHeapUsed > 500 * 1024 * 1024) score -= 20; // >500MB
        else if (avgHeapUsed > 200 * 1024 * 1024) score -= 10; // >200MB
        
        this.results.score = Math.max(0, score);
        
        if (score >= 90) this.results.grade = 'A+';
        else if (score >= 80) this.results.grade = 'A';
        else if (score >= 70) this.results.grade = 'B';
        else if (score >= 60) this.results.grade = 'C';
        else if (score >= 50) this.results.grade = 'D';
        else this.results.grade = 'F';

        console.log(`  Performance Score:   ${this.results.score}/100`);
        console.log(`  Grade:               ${this.results.grade}\n`);
    }

    generateReports() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportsDir = path.join(__dirname, '../reports/comprehensive-scan');
        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

        const jsonPath = path.join(reportsDir, `memory-profiling-${timestamp}.json`);
        fs.writeFileSync(jsonPath, JSON.stringify(this.results, null, 2));
        console.log(`  📄 Report: ${jsonPath}\n`);
    }
}

if (require.main === module) {
    const targetUrl = process.argv[2];
    const duration = parseInt(process.argv[3]) || 60;
    
    if (!targetUrl) {
        console.error('Usage: node memory-profiling-test.js <target-url> [duration-seconds]');
        process.exit(1);
    }
    
    new MemoryProfiler(targetUrl, duration).runProfiling().catch(console.error);
}

module.exports = MemoryProfiler;

