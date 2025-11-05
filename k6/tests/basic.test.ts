// import http from "k6/http";
// import { check } from "k6";

// export default function () {
//   let res;
//   try {
//     res = http.get("https://test-api.k6.io/public/crocodiles/825/");
//   } catch (e) {
//     console.error("Request failed, retrying...");
//     res = http.get("https://test-api.k6.io/public/crocodiles/825/");
//   }

//   check(res, {
//     "status is 200": (r) => r.status === 200,
//     "response time < 500ms": (r) => r.timings.duration < 500,
//   });
// }

import http from "k6/http";
import { check } from "k6";
import { options } from "../k6-options"; // import shared options

const BASE_URL = "https://reqres.in/api";

export default function () {
  const res = http.get(`${BASE_URL}/users?page=2`);
  check(res, {
    "status is 200": (r) => r.status === 200,
    "response time < 500ms": (r) => r.timings.duration < 500,
  });
}
