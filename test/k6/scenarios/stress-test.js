import http from 'k6/http';
import { check, sleep } from 'k6';

// Stress test - push system beyond normal load
export const options = {
  stages: [
    { duration: '2m', target: 100 },   // Ramp up to 100 users
    { duration: '5m', target: 100 },   // Stay at 100 users
    { duration: '2m', target: 200 },   // Ramp up to 200 users
    { duration: '5m', target: 200 },   // Stay at 200 users
    { duration: '2m', target: 300 },   // Ramp up to 300 users
    { duration: '5m', target: 300 },   // Stay at 300 users
    { duration: '10m', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    'http_req_duration': ['p(99)<2000'],  // 99% of requests should be below 2s
    'http_req_failed': ['rate<0.05'],      // Error rate should be less than 5%
  },
};

const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export default function () {
  // Test frontend
  const frontendRes = http.get(FRONTEND_URL);
  check(frontendRes, {
    'frontend status is 200': (r) => r.status === 200,
  });
  
  sleep(0.5);
  
  // Test backend
  const backendRes = http.get(`${BACKEND_URL}/health`);
  check(backendRes, {
    'backend status is 200': (r) => r.status === 200,
  });
  
  sleep(0.5);
}

export function handleSummary(data) {
  return {
    'reports/k6/stress-test-summary.json': JSON.stringify(data),
  };
}

