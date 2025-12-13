import http from 'k6/http';
import { check, sleep } from 'k6';

// Smoke test - minimal load to verify system works
export const options = {
  vus: 1,              // 1 virtual user
  duration: '1m',      // 1 minute
  thresholds: {
    'http_req_duration': ['p(99)<1000'],  // 99% of requests should be below 1s
    'http_req_failed': ['rate<0.01'],      // Error rate should be less than 1%
  },
};

const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:5502';
const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

export default function () {
  // Test frontend
  const frontendRes = http.get(FRONTEND_URL);
  check(frontendRes, {
    'frontend is up': (r) => r.status === 200,
  });
  
  sleep(1);
  
  // Test backend
  const backendRes = http.get(`${BACKEND_URL}/health`);
  check(backendRes, {
    'backend is up': (r) => r.status === 200,
  });
  
  sleep(1);
}

export function handleSummary(data) {
  return {
    'reports/k6/smoke-test-summary.json': JSON.stringify(data),
  };
}

