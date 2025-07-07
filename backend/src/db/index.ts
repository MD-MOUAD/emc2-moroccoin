import mongoose from "mongoose";
import { config } from "../config/app.config";

const connectDatabase = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log("Mongoose connected");
  } catch (error) {
    console.error("Mongoose connection error:", error);
    throw error;
  }
};

export default connectDatabase;
