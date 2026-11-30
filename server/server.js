require("dotenv").config();

// Local only: some networks block the Atlas (SRV) DNS lookup, so use Google DNS.
if (process.env.NODE_ENV !== "production") {
  require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
}

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

function validateEnvironment() {
  const required = ["MONGO_URI", "JWT_SECRET"];

  const missing = required.filter(
    (key) => !process.env[key] || !process.env[key].trim()
  );

  if (missing.length > 0) {
    console.error(
      `❌ Missing required environment variable(s): ${missing.join(", ")}`
    );
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.error("❌ JWT_SECRET must be at least 32 characters long");
    process.exit(1);
  }
}

async function startServer() {
  try {
    validateEnvironment();

    console.log("⏳ Connecting to Database...");

    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server");
    console.error(error.message);
    process.exit(1);
  }
}

startServer();