const mongoose = require("mongoose");
const ENVIRONMENT = require("../config/environment");

async function connectDatabase(uri = ENVIRONMENT.MONGO_URI) {
  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

async function disconnectDatabase() {
  try {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  } catch (err) {
    console.error("Error disconnecting MongoDB:", err.message);
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};

