
import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);

    const email = "rrajput90261@gmail.com";

    const user = await User.findOne({ email });

    if (!user) {
      console.log("User not found. Check your registered email.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Admin role assigned successfully!");
  } catch (error) {
    console.error("Admin setup error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
  