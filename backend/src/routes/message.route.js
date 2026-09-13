import express from "express";

import {
  getMessages,
  getUsersForSidebar,
  getConversationsForSidebar,
  sendMessage,
  savePushToken,
} from "../controllers/message.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

router.use(protectRoute);

// ===============================
// USERS
// ===============================

router.get("/users", getUsersForSidebar);

// ===============================
// CONVERSATIONS
// ===============================

router.get(
  "/conversations",
  getConversationsForSidebar
);

// ===============================
// PUSH NOTIFICATION TOKEN
// ===============================

router.post(
  "/push-token",
  savePushToken
);

// ===============================
// MESSAGES
// ===============================

router.get("/:id", getMessages);

router.post(
  "/send/:id",
  upload.single("media"),
  sendMessage
);

export default router;