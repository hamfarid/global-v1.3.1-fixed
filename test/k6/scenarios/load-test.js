import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 10 },   // Ramp up to 10 users
    { duration: '5m', target: 10 },   // Stay at 10 users
    { duration: '2m', target: 50 },   // Ramp up to 50 users
    { duration: '5m', target: 50 },   // Stay at 50 users
    { duration: '2m', target: 100 },  // Ramp up to 100 users
    { duration: '5m', target: 100 },  // Stay at 100 users
    { duration: '5m', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500', 'p(99)<1000'],  // 95% of requests should be below 500ms
    'http_req_failed': ['rate<0.01'],                   // Error rate should be less than 1%
    'errors': ['rate<0.1'],                             // Custom error rate
  },
};

const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export default function () {
  // Test frontend
  const frontendRes = http.get(FRONTEND_URL);
  
  check(frontendRes, {
    'frontend status is 200': (r) => r.status === 200,
    'frontend response time < 500ms': (r) => r.timings.duration < 500,
  }) || errorRate.add(1);
  
  sleep(1);
  
  // Test backend health endpoint
  const backendHealthRes = http.get(`${BACKEND_URL}/health`);
  
  check(backendHealthRes, {
    'backend health status is 200': (r) => r.status === 200,
    'backend health response time < 200ms': (r) => r.timings.duration < 200,
    'backend health returns ok': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.status === 'ok';
      } catch (e) {
        return false;
      }
    },
  }) || errorRate.add(1);
  
  sleep(1);
  
  // Test backend API endpoint (example)
  const backendApiRes = http.get(`${BACKEND_URL}/api/version`);
  
  check(backendApiRes, {
    'backend api status is 200 or 404': (r) => r.status === 200 || r.status === 404,
    'backend api response time < 300ms': (r) => r.timings.duration < 300,
  }) || errorRate.add(1);
  
  sleep(2);
}

export function handleSummary(data) {
  return {
    'reports/k6/load-test-summary.json': JSON.stringify(data),
    'reports/k6/load-test-summary.html': htmlReport(data),
  };
}

function htmlReport(data) {
  const metrics = data.metrics;
  
  return `
<!DOCTYPE html>
<html>
<head>
  <title>k6 Load Test Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #333; }
    table { border-collapse: collapse; width: 100%; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #4CAF50; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
    .pass { color: green; font-weight: bold; }
    .fail { color: red; font-weight: bold; }
  </style>
</head>
<body>
  <h1>k6 Load Test Report</h1>
  <p><strong>Date:</strong> ${new Date().toISOString()}</p>
  
  <h2>Summary</h2>
  <table>
    <tr>
      <th>Metric</th>
      <th>Value</th>
    </tr>
    <tr>
      <td>Total Requests</td>
      <td>${metrics.http_reqs ? metrics.http_reqs.values.count : 'N/A'}</td>
    </tr>
    <tr>
      <td>Failed Requests</td>
      <td>${metrics.http_req_failed ? (metrics.http_req_failed.values.rate * 100).toFixed(2) + '%' : 'N/A'}</td>
    </tr>
    <tr>
      <td>Avg Response Time</td>
      <td>${metrics.http_req_duration ? metrics.http_req_duration.values.avg.toFixed(2) + 'ms' : 'N/A'}</td>
    </tr>
    <tr>
      <td>P95 Response Time</td>
      <td>${metrics.http_req_duration ? metrics.http_req_duration.values['p(95)'].toFixed(2) + 'ms' : 'N/A'}</td>
    </tr>
    <tr>
      <td>P99 Response Time</td>
      <td>${metrics.http_req_duration ? metrics.http_req_duration.values['p(99)'].toFixed(2) + 'ms' : 'N/A'}</td>
    </tr>
  </table>
  
  <h2>Thresholds</h2>
  <table>
    <tr>
      <th>Threshold</th>
      <th>Status</th>
    </tr>
    ${Object.entries(data.thresholds || {}).map(([name, threshold]) => `
    <tr>
      <td>${name}</td>
      <td class="${threshold.ok ? 'pass' : 'fail'}">${threshold.ok ? 'PASS' : 'FAIL'}</td>
    </tr>
    `).join('')}
  </table>
</body>
</html>
  `;
}

