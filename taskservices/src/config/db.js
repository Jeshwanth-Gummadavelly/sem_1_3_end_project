import mongoose from "mongoose";

export async function connectMongo() {
  const primaryUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/product_catalog";
  mongoose.set("strictQuery", true);

  try {
    console.log(`Connecting to primary database: ${primaryUri.replace(/:([^:@]+)@/, ":*****@")}`);
    await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected to primary database successfully!");
    return;
  } catch (error) {
    console.warn("Failed to connect to primary MongoDB database:", error.message);
  }

  const fallbacks = [
    "mongodb://127.0.0.1:27017/product_catalog",
    "mongodb://127.0.0.1:27028/product_catalog"
  ];

  for (const fallbackUri of fallbacks) {
    if (primaryUri === fallbackUri) continue;
    try {
      console.log(`Trying local fallback: ${fallbackUri}`);
      await mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 3000 });
      console.log(`MongoDB connected to fallback successfully: ${fallbackUri}`);
      return;
    } catch (fallbackError) {
      console.warn(`Failed fallback connection to ${fallbackUri}:`, fallbackError.message);
    }
  }

  throw new Error("Could not connect to MongoDB Atlas or any local fallback instances.");
}
