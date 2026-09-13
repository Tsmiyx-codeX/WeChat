import { getAuth } from "@clerk/express";
import User from "../models/User.model.js";

export async function protectRoute(req, res, next) {
  try {
    // Check if Authorization header is reaching the backend
    console.log(
      "AUTH HEADER:",
      req.headers.authorization ? "Bearer token received" : "NO TOKEN"
    );

    const { userId } = getAuth(req);

    console.log("Clerk userId:", userId);

    // No Clerk user
    if (!userId) {
      console.log("❌ No Clerk userId");
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Find the matching MongoDB user
    const user = await User.findOne({
      clerkId: userId,
    });

    console.log(
      "User found:",
      user ? `${user.fullName} (${user._id})` : "NO USER"
    );

    // Clerk account exists but MongoDB profile doesn't
    if (!user) {
      return res.status(404).json({
        message: "User profile is not synced yet",
      });
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}