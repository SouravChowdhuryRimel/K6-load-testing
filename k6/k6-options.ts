import { Options } from "k6/options";

export const options: Options = {
  vus: 10, // number of virtual users
  duration: "10s", // total test duration
  thresholds: {
    http_req_failed: ["rate<0.01"], // less than 1% requests should fail
    http_req_duration: ["p(95)<500"], // 95% of requests < 500ms
  },
};
