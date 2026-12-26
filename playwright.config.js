export default {
  testMatch: "daywear.spec.js",
  use: { channel: "chrome", baseURL: "http://127.0.0.1:4198" },
  webServer: {
    command: "node serve.js",
    url: "http://127.0.0.1:4198",
    stderr: "ignore",
  },
};
