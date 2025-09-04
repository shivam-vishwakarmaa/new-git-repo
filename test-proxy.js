const https = require("https");

function testEndpoint(url, method = "GET", data = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          body: body,
        });
      });
    });

    req.on("error", (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testProxy() {
  try {
    console.log("Testing proxy server...");

    // Test proxy forwarding to local API server
    console.log("\n1. Testing proxy forwarding to /api/auth/login...");
    const loginData = {
      email: "test@example.com",
      password: "testpassword123",
    };
    const proxyLoginResult = await testEndpoint(
      "http://localhost:3001/api/auth/login",
      "POST",
      loginData
    );
    console.log("Proxy login status:", proxyLoginResult.status);
    console.log("Proxy login response:", proxyLoginResult.body);

    // Test direct local API server
    console.log("\n2. Testing direct local API server /auth/login...");
    const directLoginResult = await testEndpoint(
      "http://localhost:3002/auth/login",
      "POST",
      loginData
    );
    console.log("Direct login status:", directLoginResult.status);
    console.log("Direct login response:", directLoginResult.body);
  } catch (error) {
    console.error("Test error:", error.message);
  }
}

testProxy();
