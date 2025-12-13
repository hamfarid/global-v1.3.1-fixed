import http from 'k6/http';
import { check, sleep } from 'k6';

// Spike test - sudden surge in traffic
export const options = {
  stages: [
    { duration: '10s', target: 100 },   // Quick ramp up to 100 users
    { duration: '1m', target: 100 },    // Stay at 100 users
    { duration: '10s', target: 1000 },  // Spike to 1000 users
    { duration: '3m', target: 1000 },   // Stay at 1000 users
    { duration: '10s', target: 100 },   // Quick ramp down to 100 users
    { duration: '3m', target: 100 },    // Recovery at 100 users
    { duration: '10s', target: 0 },     // Ramp down to 0 users
  ],
  thresholds: {
    'http_req_duration': ['p(99)<3000'],  // 99% of requests should be below 3s
    'http_req_failed': ['rate<0.1'],       // Error rate should be less than 10%
  },
};

const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export default function () {
  // Test frontend
  const frontendRes = http.get(FRONTEND_URL);
  check(frontendRes, {
    'frontend responds': (r) => r.status === 200 || r.status === 503,
  });
  
  sleep(0.3);
  
  // Test backend
  const backendRes = http.get(`${BACKEND_URL}/health`);
  check(backendRes, {
    'backend responds': (r) => r.status === 200 || r.status === 503,
  });
  
  sleep(0.3);
}

export function handleSummary(data) {
  return {
    'reports/k6/spike-test-summary.json': JSON.stringify(data),
  };
}

