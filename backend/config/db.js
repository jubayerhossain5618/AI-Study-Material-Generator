const mongoose = require("mongoose");

// Disable mongoose command buffering when disconnected so requests fail fast instead of hanging
mongoose.set("bufferCommands", false);

const connectDB = async () => {
  const mongoUri =
    process.env.MONGO_URI ||
    "mongodb://localhost:27017/AIStudyMaterial";

  if (
    !mongoUri ||
    mongoUri === "your_mongodb_connection_string"
  ) {
    console.warn(
      "⚠️ MONGO_URI is not configured in backend/.env. Please set a valid MongoDB URI."
    );
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });

    console.log(
      `✅ MongoDB Connected: ${conn.connection.host}`
    );

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB runtime error:", err.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB disconnected");
    });
  } catch (error) {
    console.warn(
      `⚠️ Local MongoDB not reachable (${error.message}). Server will remain running; start MongoDB or update MONGO_URI in backend/.env.`
    );
  }
};

module.exports = connectDB;