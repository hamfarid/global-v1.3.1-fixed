import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metric for API errors
const errorRate = new Rate('backend_api_errors');

// k6 options: خفيف نسبيًا ومركّز على الـ API
export const options = {
  stages: [
    { duration: '1m', target: 5 },   // ramp-up بسيط
    { duration: '3m', target: 20 },  // حمل ثابت متوسط
    { duration: '1m', target: 0 },   // نزول تدريجي
  ],
  thresholds: {
    http_req_duration: ['p(95)<400', 'p(99)<800'],
    http_req_failed: ['rate<0.01'],
    backend_api_errors: ['rate<0.05'],
  },
};

const BACKEND_URL = __ENV.BACKEND_URL || 'http://localhost:5002';

function checkEndpoint(name, url, expectations) {
  const res = http.get(url);

  const ok = check(res, expectations);
  if (!ok) {
    errorRate.add(1);
  }
}

export default function () {
  // /health
  group('GET /health', () => {
    checkEndpoint('health', `${BACKEND_URL}/health`, {
      'status is 200': (r) => r.status === 200,
      'response < 200ms': (r) => r.timings.duration < 200,
    });
  });

  sleep(0.5);

  // /api/version
  group('GET /api/version', () => {
    checkEndpoint('api_version', `${BACKEND_URL}/api/version`, {
      'status is 200 or 404': (r) => r.status === 200 || r.status === 404,
      'response < 300ms': (r) => r.timings.duration < 300,
    });
  });

  sleep(0.5);

  // /api/status (اختياري) – لا نفشل الاختبار إذا لم يكن موجودًا
  group('GET /api/status (optional)', () => {
    const res = http.get(`${BACKEND_URL}/api/status`);

    check(res, {
      'status is 2xx/3xx/404': (r) =>
        (r.status >= 200 && r.status < 400) || r.status === 404,
      'response < 400ms': (r) => r.timings.duration < 400,
    }) || errorRate.add(1);
  });

  sleep(1);
}

export function handleSummary(data) {
  return {
    'reports/k6/backend-api-summary.json': JSON.stringify(data, null, 2),
  };
}

