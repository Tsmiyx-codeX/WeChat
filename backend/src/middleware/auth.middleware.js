import { getAuth } from "@clerk/express";
import User from "../models/User.model.js";

export async function protectRoute(req, res, next) { //nxt is bez after protect method other function will run
  try {
    const { userId } = getAuth(req);

    if (!userId) { //user not authorized
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await User.findOne({ clerkId: userId }); //take user frm databse and pass clerk id

    console.log("Clerk ID:", req.auth.userId);

const user = await User.findOne({
  clerkId: req.auth.userId
});

console.log("Mongo User:", user);

    if (!user) {
      res.status(404).json({ message: "User profile is not synced yet" });
      return;
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("Error in protectRoute middleware:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}