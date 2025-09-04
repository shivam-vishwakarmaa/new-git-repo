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

async function testSupabaseFunction() {
  try {
    console.log("Testing Supabase edge function...");

    // Test the health endpoint
    console.log("\n1. Testing health endpoint...");
    const healthResult = await testEndpoint(
      "https://csxxtduztkdvmhcxvjjp.supabase.co/functions/v1/make-server-6ebd7e4d/health"
    );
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
      "https://csxxtduztkdvmhcxvjjp.supabase.co/functions/v1/make-server-6ebd7e4d/auth/register",
      "POST",
      registerData
    );
    console.log("Register endpoint status:", registerResult.status);
    console.log("Register response:", registerResult.body);
  } catch (error) {
    console.error("Test error:", error.message);
  }
}

testSupabaseFunction();
