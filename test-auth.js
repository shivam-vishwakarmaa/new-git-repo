const fetch = require("node-fetch");

async function testAuth() {
  try {
    console.log("Testing login endpoint...");

    // First, register a test user
    const registerResponse = await fetch(
      "http://localhost:3002/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
          name: "Test User",
          role: "student",
          institution: "Test School",
          region: "Delhi NCR",
        }),
      }
    );

    const registerData = await registerResponse.json();
    console.log("Register response:", registerData);

    // Then try to login
    const loginResponse = await fetch("http://localhost:3002/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
    });

    const loginData = await loginResponse.json();
    console.log("Login response:", loginData);
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testAuth();
