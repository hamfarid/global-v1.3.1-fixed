import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Soak test configuration: moderate load for an extended period
export const options = {
  stages: [
    { duration: '2m', target: 20 },   // Ramp up to 20 users
    { duration: '20m', target: 20 },  // Stay at 20 users
    { duration: '5m', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<600', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    errors: ['rate<0.1'],
  },
};

const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export default function () {
  const frontendRes = http.get(FRONTEND_URL);

  check(frontendRes, {
    'frontend status is 200': (r) => r.status === 200,
    'frontend p95 < 600ms': (r) => r.timings.duration < 600,
  }) || errorRate.add(1);

  sleep(1);

  const backendHealthRes = http.get(`${BACKEND_URL}/health`);

  check(backendHealthRes, {
    'backend health status is 200': (r) => r.status === 200,
    'backend health p95 < 300ms': (r) => r.timings.duration < 300,
  }) || errorRate.add(1);

  sleep(1);
}

export function handleSummary(data) {
  return {
    'reports/k6/soak-test-summary.json': JSON.stringify(data),
    'reports/k6/soak-test-summary.html': htmlReport(data),
  };
}

function htmlReport(data) {
  const metrics = data.metrics;

  return `
<!DOCTYPE html>
<html>
<head>
  <title>k6 Soak Test Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #333; }
    table { border-collapse: collapse; width: 100%; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #007bff; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
    .pass { color: green; font-weight: bold; }
    .fail { color: red; font-weight: bold; }
  </style>
</head>
<body>
  <h1>k6 Soak Test Report</h1>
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

