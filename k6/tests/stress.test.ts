// import http from "k6/http";
// import { sleep } from "k6";

// export const options = {
//   stages: [
//     { duration: "30s", target: 20 }, // ramp-up
//     { duration: "1m", target: 50 },  // sustained load
//     { duration: "30s", target: 0 },  // ramp-down
//   ],
// };

// export default function () {
//   http.get("https://test-api.k6.io/public/crocodiles/");
//   sleep(1);
// }

import http, { Response } from "k6/http";
import { check, sleep } from "k6";

// ✅ Base URL
const BASE_URL = "https://reqres.in/api";

// ✅ k6 options with stages and thresholds
export const options = {
  stages: [
    { duration: "30s", target: 20 }, // ramp-up to 20 VUs
    { duration: "1m", target: 50 },  // sustained load of 50 VUs
    { duration: "30s", target: 0 },  // ramp-down to 0 VUs
  ],
  thresholds: {
    http_req_failed: ["rate<0.05"],   // <5% failed requests allowed
    http_req_duration: ["p(95)<500"], // 95% requests < 500ms
  },
};

// ✅ Helper function for POST requests
interface UserPayload {
  name: string;
  job: string;
}

function postApi(endpoint: string, payload: UserPayload): Response {
  const params = { headers: { "Content-Type": "application/json" } };
  let res: Response;

  try {
    res = http.post(`${BASE_URL}${endpoint}`, JSON.stringify(payload), params);
  } catch (e) {
    console.error("POST request failed, retrying...");
    res = http.post(`${BASE_URL}${endpoint}`, JSON.stringify(payload), params);
  }

  return res;
}

// ✅ Helper function for GET requests
function getApi(endpoint: string): Response {
  let res: Response;
  try {
    res = http.get(`${BASE_URL}${endpoint}`);
  } catch (e) {
    console.error("GET request failed, retrying...");
    res = http.get(`${BASE_URL}${endpoint}`);
  }
  return res;
}

// ✅ Main stress test function
export default function () {
  // --- POST API 1 ---
  const post1Payload: UserPayload = { name: "Alice", job: "Tester" };
  const post1Res = postApi("/users", post1Payload);
  check(post1Res, {
    "POST API 1 status is 201": (r) => r.status === 201,
    "POST API 1 response time < 500ms": (r) => r.timings.duration < 500,
  });

  // --- POST API 2 ---
  const post2Payload: UserPayload = { name: "Bob", job: "Developer" };
  const post2Res = postApi("/users", post2Payload);
  check(post2Res, {
    "POST API 2 status is 201": (r) => r.status === 201,
    "POST API 2 response time < 500ms": (r) => r.timings.duration < 500,
  });

  // --- GET API ---
  const getRes = getApi("/users?page=2");
  check(getRes, {
    "GET API status is 200": (r) => r.status === 200,
    "GET API response time < 500ms": (r) => r.timings.duration < 500,
  });

  // Optional: log responses for debugging
  console.log("POST API 1 response:", post1Res.body);
  console.log("POST API 2 response:", post2Res.body);
  console.log("GET API response:", getRes.body);

  sleep(1); // wait 1s between iterations
}
