const path = require("node:path");
const port = require("./scripts/port.cjs");

module.exports = {
  apps: [{
    name: "lovybee",
    cwd: __dirname,
    script: path.join(__dirname, "node_modules/next/dist/bin/next"),
    args: ["start", "--hostname", "127.0.0.1", "--port", port],
    interpreter: process.execPath,
    node_args: "--max-old-space-size=640",
    instances: 1,
    exec_mode: "fork",
    watch: false,
    autorestart: true,
    max_memory_restart: "900M",
    max_restarts: 8,
    min_uptime: "15s",
    exp_backoff_restart_delay: 1000,
    kill_timeout: 30000,
    time: true,
    env: { NODE_ENV: "production", PORT: port, NEXT_TELEMETRY_DISABLED: "1", LB_CONTACT_ENABLED: process.env.LB_CONTACT_ENABLED === "yes" ? "yes" : "no" },
  }],
};
