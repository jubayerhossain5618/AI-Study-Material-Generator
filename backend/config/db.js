const mongoose = require("mongoose");

let connectPromise = null;

const connectDB = async () => {
  const mongoUri =
    process.env.MONGO_URI ||
    "mongodb://localhost:27017/AIStudyMaterial";

  if (!mongoUri || mongoUri === "your_mongodb_connection_string") {
    console.warn(
      "⚠️ MONGO_URI is not configured. Please set a valid MongoDB URI."
    );
    return null;
  }

  // Already connected
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Connection already in progress
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    })
    .then((conn) => {
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      connectPromise = null;
      return conn;
    })
    .catch((error) => {
      connectPromise = null;
      console.error(`❌ Database Connection Error: ${error.message}`);
      // Retry in background after 5 seconds so Render/Atlas cold starts recover automatically
      setTimeout(() => {
        if (mongoose.connection.readyState === 0) {
          connectDB();
        }
      }, 5000);
      return null;
    });

  return connectPromise;
};

mongoose.connection.on("error", (err) => {
  console.error("MongoDB runtime error:", err.message);
});

mongoose.connection.on("disconnected", () => {
  console.warn("⚠️ MongoDB disconnected");
});

module.exports = connectDB;
