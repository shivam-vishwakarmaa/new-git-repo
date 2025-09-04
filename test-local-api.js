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

async function testLocalAPI() {
  try {
    console.log("Testing local API server...");

    // Test the health endpoint
    console.log("\n1. Testing health endpoint...");
    const healthResult = await testEndpoint("http://localhost:3002/health");
    console.log("Health endpoint status:", healthResult.status);
    console.log("Health response:", healthResult.body);

    // Test register endpoint
    console.log("\n2. Testing register endpoint...");
    const registerData = {
      email: "test@example.com",
      password: "testpassword123",
      name: "Test User",
      role: "student",
      institution: "Test School",
      region: "Delhi NCR",
    };
    const registerResult = await testEndpoint(
      "http://localhost:3002/auth/register",
      "POST",
      registerData
    );
    console.log("Register endpoint status:", registerResult.status);
    console.log("Register response:", registerResult.body);

    // Test login endpoint
    console.log("\n3. Testing login endpoint...");
    const loginData = {
      email: "test@example.com",
      password: "testpassword123",
    };
    const loginResult = await testEndpoint(
      "http://localhost:3002/auth/login",
      "POST",
      loginData
    );
    console.log("Login endpoint status:", loginResult.status);
    console.log("Login response:", loginResult.body);
  } catch (error) {
    console.error("Test error:", error.message);
  }
}

testLocalAPI();
