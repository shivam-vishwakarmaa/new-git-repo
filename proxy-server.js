const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

// Enable CORS for all routes
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
    ],
    credentials: true,
  })
);

// Proxy middleware for local API server
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true,
    pathRewrite: {
      "^/api/auth": "",
    },
    onProxyReq: (proxyReq, req, res) => {
      console.log("Proxying request:", req.method, req.url);
    },
    onProxyRes: (proxyRes, req, res) => {
      console.log("Proxy response:", proxyRes.statusCode, req.url);
    },
    onError: (err, req, res) => {
      console.error("Proxy error:", err);
    },
  })
);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
  console.log(
    `Forwarding /api/auth/* to local API server at http://localhost:3002`
  );
});
