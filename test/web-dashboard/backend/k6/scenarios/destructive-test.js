/**
 * Destructive Load Test - k6 Script
 * 
 * ⚠️⚠️⚠️  WARNING: EXTREMELY DESTRUCTIVE TEST ⚠️⚠️⚠️
 * 
 * This test is designed to BREAK the system:
 * - Extreme concurrent load (5000+ VUs)
 * - Large payloads (10MB+)
 * - Rapid fire requests
 * - Connection exhaustion
 * - Resource starvation
 * 
 * ⛔ NEVER RUN ON PRODUCTION ⛔
 * ⛔ ONLY ON ISOLATED TEST ENVIRONMENTS ⛔
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');
const connectionErrors = new Counter('connection_errors');
const timeoutErrors = new Counter('timeout_errors');
const activeConnections = new Gauge('active_connections');

// Configuration
const TARGET_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export const options = {
    scenarios: {
        // Scenario 1: Overwhelming concurrent connections
        connection_flood: {
            executor: 'constant-vus',
            vus: 2000,
            duration: '5m',
            exec: 'connectionFlood',
        },
        
        // Scenario 2: Large payload bombardment
        payload_bomb: {
            executor: 'constant-arrival-rate',
            rate: 100,
            timeUnit: '1s',
            duration: '5m',
            preAllocatedVUs: 500,
            maxVUs: 1000,
            exec: 'payloadBomb',
            startTime: '5m',
        },
        
        // Scenario 3: Rapid fire requests
        rapid_fire: {
            executor: 'ramping-arrival-rate',
            startRate: 100,
            timeUnit: '1s',
            preAllocatedVUs: 1000,
            maxVUs: 3000,
            stages: [
                { duration: '2m', target: 500 },
                { duration: '2m', target: 1000 },
                { duration: '2m', target: 2000 },
            ],
            exec: 'rapidFire',
            startTime: '10m',
        },
        
        // Scenario 4: Resource exhaustion
        resource_drain: {
            executor: 'constant-vus',
            vus: 1000,
            duration: '5m',
            exec: 'resourceDrain',
            startTime: '16m',
        },
    },
    
    // Relaxed thresholds - we expect failures
    thresholds: {
        'http_req_duration': ['p(50)<30000'], // 50% under 30s
        'http_req_failed': ['rate<0.9'],      // Less than 90% failures
    },
    
    // Network settings
    noVUConnectionReuse: false,
    userAgent: 'K6-Destructive-Test/1.0',
    insecureSkipTLSVerify: true,
    
    // Timeouts
    httpDebug: 'full',
};

// Test data
const hugePayload = randomString(10 * 1024 * 1024); // 10MB
const largePayload = randomString(1024 * 1024);      // 1MB
const mediumPayload = randomString(100 * 1024);      // 100KB

export function setup() {
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║     🔥🔥🔥 DESTRUCTIVE TEST - STARTING 🔥🔥🔥                ║');
    console.log('║                                                              ║');
    console.log('║  ⚠️⚠️⚠️  THIS WILL ATTEMPT TO BREAK THE SYSTEM ⚠️⚠️⚠️      ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
    
    console.log(`Target Frontend: ${TARGET_URL}`);
    console.log(`Target Backend:  ${BACKEND_URL}`);
    console.log(`\nTest will run for approximately 21 minutes`);
    console.log(`Expected to generate 500,000+ requests\n`);
    
    return {
        startTime: Date.now(),
    };
}

/**
 * Scenario 1: Connection Flood
 * Open massive number of connections simultaneously
 */
export function connectionFlood() {
    activeConnections.add(1);
    
    const responses = http.batch([
        ['GET', TARGET_URL],
        ['GET', `${TARGET_URL}/about`],
        ['GET', `${TARGET_URL}/contact`],
        ['GET', `${BACKEND_URL}/api/users`],
        ['GET', `${BACKEND_URL}/api/products`],
        ['GET', `${BACKEND_URL}/api/orders`],
    ]);
    
    responses.forEach((response, index) => {
        const success = check(response, {
            'status is not 0': (r) => r.status !== 0,
        });
        
        if (!success) {
            connectionErrors.add(1);
            errorRate.add(1);
        }
        
        if (response.timings && response.timings.duration) {
            responseTime.add(response.timings.duration);
        }
    });
    
    activeConnections.add(-1);
    
    // No sleep - maximum pressure
}

/**
 * Scenario 2: Payload Bomb
 * Send extremely large payloads
 */
export function payloadBomb() {
    const payloads = [
        { size: 'huge', data: hugePayload },
        { size: 'large', data: largePayload },
        { size: 'medium', data: mediumPayload },
    ];
    
    const payload = payloads[Math.floor(Math.random() * payloads.length)];
    
    const response = http.post(
        `${BACKEND_URL}/api/upload`,
        payload.data,
        {
            headers: {
                'Content-Type': 'application/octet-stream',
                'X-Payload-Size': payload.size,
            },
            timeout: '60s',
            tags: { name: `Payload Bomb (${payload.size})` },
        }
    );
    
    const success = check(response, {
        'payload accepted or rejected': (r) => r.status !== 0,
    });
    
    if (!success) {
        errorRate.add(1);
    }
    
    if (response.timings && response.timings.duration) {
        responseTime.add(response.timings.duration);
    }
}

/**
 * Scenario 3: Rapid Fire
 * Send requests as fast as possible
 */
export function rapidFire() {
    const endpoints = [
        `${TARGET_URL}`,
        `${TARGET_URL}/search?q=${randomString(50)}`,
        `${TARGET_URL}/api/data?id=${Math.floor(Math.random() * 10000)}`,
        `${BACKEND_URL}/api/users`,
        `${BACKEND_URL}/api/products?page=${Math.floor(Math.random() * 100)}`,
        `${BACKEND_URL}/api/orders?limit=1000`,
        `${BACKEND_URL}/api/stats`,
        `${BACKEND_URL}/api/reports`,
    ];
    
    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    
    const response = http.get(endpoint, {
        timeout: '10s',
        tags: { name: 'Rapid Fire' },
    });
    
    const success = check(response, {
        'got response': (r) => r.status !== 0,
    });
    
    if (!success) {
        if (response.error_code === 1050) {
            timeoutErrors.add(1);
        }
        errorRate.add(1);
    }
    
    if (response.timings && response.timings.duration) {
        responseTime.add(response.timings.duration);
    }
    
    // No sleep - rapid fire
}

/**
 * Scenario 4: Resource Drain
 * Requests designed to consume maximum resources
 */
export function resourceDrain() {
    // CPU-intensive operations
    const cpuIntensive = [
        `${BACKEND_URL}/api/calculate?iterations=1000000`,
        `${BACKEND_URL}/api/sort?size=100000`,
        `${BACKEND_URL}/api/hash?data=${randomString(10000)}`,
        `${BACKEND_URL}/api/compress?data=${randomString(50000)}`,
    ];
    
    // Memory-intensive operations
    const memoryIntensive = [
        `${BACKEND_URL}/api/aggregate?limit=10000`,
        `${BACKEND_URL}/api/export?format=json&size=large`,
        `${BACKEND_URL}/api/report?detailed=true&range=all`,
    ];
    
    // Database-intensive operations
    const dbIntensive = [
        `${BACKEND_URL}/api/search?q=${randomString(20)}&deep=true`,
        `${BACKEND_URL}/api/analytics?range=year`,
        `${BACKEND_URL}/api/join?tables=all`,
    ];
    
    const allEndpoints = [...cpuIntensive, ...memoryIntensive, ...dbIntensive];
    const endpoint = allEndpoints[Math.floor(Math.random() * allEndpoints.length)];
    
    const response = http.get(endpoint, {
        timeout: '30s',
        tags: { name: 'Resource Drain' },
    });
    
    const success = check(response, {
        'resource operation completed': (r) => r.status !== 0,
    });
    
    if (!success) {
        errorRate.add(1);
    }
    
    if (response.timings && response.timings.duration) {
        responseTime.add(response.timings.duration);
    }
    
    sleep(0.1);
}

export function teardown(data) {
    const duration = (Date.now() - data.startTime) / 1000;
    
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                                                              ║');
    console.log('║     🔥 DESTRUCTIVE TEST COMPLETE 🔥                          ║');
    console.log('║                                                              ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
    
    console.log(`Total Duration: ${(duration / 60).toFixed(2)} minutes`);
    console.log(`\n⚠️  Check system logs for crashes, errors, and resource exhaustion`);
    console.log(`⚠️  Verify system recovery and stability`);
    console.log(`⚠️  Review monitoring dashboards for anomalies\n`);
}

export function handleSummary(data) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    return {
        [`reports/comprehensive-scan/destructive-test-${timestamp}.json`]: JSON.stringify(data, null, 2),
        [`reports/comprehensive-scan/destructive-test-${timestamp}.html`]: generateHTMLReport(data),
        'stdout': textSummary(data),
    };
}

function textSummary(data) {
    const metrics = data.metrics;
    
    let summary = '\n';
    summary += '╔══════════════════════════════════════════════════════════════╗\n';
    summary += '║           DESTRUCTIVE TEST RESULTS                           ║\n';
    summary += '╚══════════════════════════════════════════════════════════════╝\n\n';
    
    summary += 'Overall Statistics:\n';
    summary += `  Total Requests:       ${metrics.http_reqs.values.count}\n`;
    summary += `  Failed Requests:      ${metrics.http_req_failed.values.passes} (${(metrics.http_req_failed.values.rate * 100).toFixed(2)}%)\n`;
    summary += `  Connection Errors:    ${metrics.connection_errors ? metrics.connection_errors.values.count : 0}\n`;
    summary += `  Timeout Errors:       ${metrics.timeout_errors ? metrics.timeout_errors.values.count : 0}\n`;
    summary += `  Request Rate:         ${metrics.http_reqs.values.rate.toFixed(2)} req/s\n\n`;
    
    summary += 'Response Times:\n';
    summary += `  Min:                  ${metrics.http_req_duration.values.min.toFixed(2)}ms\n`;
    summary += `  Avg:                  ${metrics.http_req_duration.values.avg.toFixed(2)}ms\n`;
    summary += `  Max:                  ${metrics.http_req_duration.values.max.toFixed(2)}ms\n`;
    summary += `  p(50):                ${metrics.http_req_duration.values['p(50)'].toFixed(2)}ms\n`;
    summary += `  p(95):                ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
    summary += `  p(99):                ${metrics.http_req_duration.values['p(99)'].toFixed(2)}ms\n\n`;
    
    summary += 'System Survival Analysis:\n';
    const failureRate = metrics.http_req_failed.values.rate;
    
    if (failureRate < 0.1) {
        summary += '  🛡️  INCREDIBLE - System survived with minimal failures\n';
        summary += '  The system is extremely robust!\n';
    } else if (failureRate < 0.3) {
        summary += '  💪 STRONG - System handled destructive load reasonably well\n';
        summary += '  Good resilience but room for improvement\n';
    } else if (failureRate < 0.6) {
        summary += '  ⚠️  STRUGGLING - System experienced significant degradation\n';
        summary += '  Critical improvements needed\n';
    } else if (failureRate < 0.9) {
        summary += '  🔥 CRITICAL - System barely survived\n';
        summary += '  Major architectural changes required\n';
    } else {
        summary += '  💥 CATASTROPHIC - System failed under load\n';
        summary += '  Complete redesign necessary\n';
    }
    
    summary += '\n';
    summary += 'Data Transfer:\n';
    summary += `  Received:             ${(metrics.data_received.values.count / 1024 / 1024).toFixed(2)} MB\n`;
    summary += `  Sent:                 ${(metrics.data_sent.values.count / 1024 / 1024).toFixed(2)} MB\n\n`;
    
    return summary;
}

function generateHTMLReport(data) {
    const metrics = data.metrics;
    const failureRate = (metrics.http_req_failed.values.rate * 100).toFixed(2);
    const totalRequests = metrics.http_reqs.values.count;
    const avgResponseTime = metrics.http_req_duration.values.avg.toFixed(2);
    
    let survivalRating = '';
    let survivalColor = '';
    
    if (failureRate < 10) {
        survivalRating = '🛡️ INCREDIBLE';
        survivalColor = '#28a745';
    } else if (failureRate < 30) {
        survivalRating = '💪 STRONG';
        survivalColor = '#4caf50';
    } else if (failureRate < 60) {
        survivalRating = '⚠️ STRUGGLING';
        survivalColor = '#ff9800';
    } else if (failureRate < 90) {
        survivalRating = '🔥 CRITICAL';
        survivalColor = '#ff5722';
    } else {
        survivalRating = '💥 CATASTROPHIC';
        survivalColor = '#f44336';
    }
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Destructive Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1a1a; color: #fff; padding: 20px; }
        .container { max-width: 1400px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #ff0000 0%, #8b0000 100%); padding: 60px; border-radius: 12px; text-align: center; margin-bottom: 30px; box-shadow: 0 10px 40px rgba(255,0,0,0.3); }
        .header h1 { font-size: 48px; margin-bottom: 20px; text-shadow: 2px 2px 4px rgba(0,0,0,0.5); }
        .warning-banner { background: #ff4444; padding: 30px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 8px; margin-bottom: 30px; animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        .survival-rating { background: ${survivalColor}; padding: 40px; text-align: center; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
        .survival-rating h2 { font-size: 48px; margin-bottom: 10px; }
        .survival-rating p { font-size: 24px; opacity: 0.9; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric-card { background: #2a2a2a; padding: 30px; border-radius: 12px; border-left: 6px solid #ff4444; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
        .metric-card h3 { color: #999; font-size: 16px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; }
        .metric-card .value { font-size: 42px; font-weight: bold; color: #fff; }
        .metric-card .subvalue { font-size: 18px; color: #666; margin-top: 10px; }
        .analysis { background: #2a2a2a; padding: 40px; border-radius: 12px; margin-bottom: 30px; border-left: 6px solid #ff9800; }
        .analysis h2 { font-size: 32px; margin-bottom: 20px; color: #ff9800; }
        .analysis ul { margin: 20px 0; padding-left: 30px; line-height: 2; }
        .analysis li { font-size: 18px; margin: 10px 0; }
        .scenarios { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .scenario-card { background: #2a2a2a; padding: 30px; border-radius: 12px; border-top: 4px solid #667eea; }
        .scenario-card h3 { font-size: 24px; margin-bottom: 15px; color: #667eea; }
        .scenario-card p { line-height: 1.8; color: #ccc; }
    </style>
</head>
<body>
    <div class="container">
        <div class="warning-banner">
            ⚠️⚠️⚠️ DESTRUCTIVE TEST REPORT - EXTREME TESTING RESULTS ⚠️⚠️⚠️
        </div>
        
        <div class="header">
            <h1>🔥 DESTRUCTIVE TEST REPORT 🔥</h1>
            <p style="font-size: 20px; opacity: 0.9;">System Breaking Point Analysis</p>
            <p style="font-size: 16px; opacity: 0.8; margin-top: 10px;">Target: ${TARGET_URL}</p>
            <p style="font-size: 16px; opacity: 0.8;">Duration: ${(data.state.testRunDurationMs / 1000 / 60).toFixed(2)} minutes</p>
        </div>
        
        <div class="survival-rating">
            <h2>${survivalRating}</h2>
            <p>System Survival Rating</p>
            <p style="font-size: 18px; margin-top: 20px;">${failureRate}% Failure Rate</p>
        </div>
        
        <div class="metrics">
            <div class="metric-card">
                <h3>Total Requests</h3>
                <div class="value">${totalRequests.toLocaleString()}</div>
                <div class="subvalue">${metrics.http_reqs.values.rate.toFixed(2)} req/s</div>
            </div>
            
            <div class="metric-card">
                <h3>Failed Requests</h3>
                <div class="value" style="color: #ff4444;">${metrics.http_req_failed.values.passes.toLocaleString()}</div>
                <div class="subvalue">${failureRate}% failure rate</div>
            </div>
            
            <div class="metric-card">
                <h3>Avg Response Time</h3>
                <div class="value">${avgResponseTime}ms</div>
                <div class="subvalue">p(95): ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms</div>
            </div>
            
            <div class="metric-card">
                <h3>Max Response Time</h3>
                <div class="value">${metrics.http_req_duration.values.max.toFixed(0)}ms</div>
                <div class="subvalue">Min: ${metrics.http_req_duration.values.min.toFixed(2)}ms</div>
            </div>
            
            <div class="metric-card">
                <h3>Peak Virtual Users</h3>
                <div class="value">${metrics.vus_max.values.max}</div>
                <div class="subvalue">Concurrent load</div>
            </div>
            
            <div class="metric-card">
                <h3>Data Transfer</h3>
                <div class="value">${(metrics.data_received.values.count / 1024 / 1024).toFixed(2)} MB</div>
                <div class="subvalue">Received</div>
            </div>
        </div>
        
        <div class="analysis">
            <h2>🔍 Detailed Analysis</h2>
            
            <h3 style="margin-top: 30px; margin-bottom: 15px; font-size: 24px;">System Performance Under Extreme Load:</h3>
            <ul>
                <li><strong>Request Handling:</strong> System processed ${totalRequests.toLocaleString()} requests at ${metrics.http_reqs.values.rate.toFixed(2)} req/s</li>
                <li><strong>Failure Analysis:</strong> ${failureRate}% of requests failed - ${failureRate < 30 ? 'Acceptable for destructive testing' : 'Indicates serious capacity issues'}</li>
                <li><strong>Response Time:</strong> Average ${avgResponseTime}ms with p(95) at ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms</li>
                <li><strong>Peak Load:</strong> System handled up to ${metrics.vus_max.values.max} concurrent users</li>
            </ul>
            
            <h3 style="margin-top: 30px; margin-bottom: 15px; font-size: 24px;">Critical Recommendations:</h3>
            <ul>
                ${failureRate > 30 ? '<li style="color: #ff4444;">🚨 <strong>URGENT:</strong> System cannot handle production-level traffic spikes</li>' : ''}
                ${failureRate > 30 ? '<li>Implement horizontal scaling and load balancing immediately</li>' : ''}
                ${failureRate > 30 ? '<li>Add circuit breakers and rate limiting</li>' : ''}
                ${failureRate > 30 ? '<li>Optimize database queries and add caching</li>' : ''}
                ${failureRate > 30 ? '<li>Increase server resources (CPU, RAM, connections)</li>' : ''}
                ${failureRate > 30 ? '<li>Review and optimize slow endpoints</li>' : ''}
                ${failureRate <= 30 ? '<li style="color: #28a745;">✅ System shows strong resilience under extreme load</li>' : ''}
                ${failureRate <= 30 ? '<li>Continue monitoring for sustained high-load scenarios</li>' : ''}
                ${failureRate <= 30 ? '<li>Document current capacity as baseline</li>' : ''}
                ${failureRate <= 30 ? '<li>Plan for future growth with current architecture</li>' : ''}
            </ul>
        </div>
        
        <h2 style="font-size: 32px; margin: 40px 0 20px 0;">Test Scenarios Executed:</h2>
        <div class="scenarios">
            <div class="scenario-card">
                <h3>🌊 Connection Flood</h3>
                <p>Opened 2000 concurrent connections for 5 minutes, testing connection pool limits and network capacity.</p>
            </div>
            
            <div class="scenario-card">
                <h3>💣 Payload Bomb</h3>
                <p>Sent 100 requests/second with 1-10MB payloads for 5 minutes, testing bandwidth and memory handling.</p>
            </div>
            
            <div class="scenario-card">
                <h3>⚡ Rapid Fire</h3>
                <p>Ramped up to 2000 requests/second, testing request handling capacity and queue management.</p>
            </div>
            
            <div class="scenario-card">
                <h3>🔥 Resource Drain</h3>
                <p>1000 concurrent CPU/memory/DB intensive operations for 5 minutes, testing resource management.</p>
            </div>
        </div>
        
        <div style="background: #2a2a2a; padding: 30px; border-radius: 12px; margin-top: 30px; text-align: center;">
            <p style="font-size: 18px; color: #999;">⚠️ This was a destructive test designed to push the system beyond normal limits</p>
            <p style="font-size: 16px; color: #666; margin-top: 10px;">Review system logs, monitoring dashboards, and error reports for complete analysis</p>
        </div>
    </div>
</body>
</html>`;
}

