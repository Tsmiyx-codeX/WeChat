import express from "express";
import { checkAuth } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

//api/auth/check
router.get("/check", protectRoute, checkAuth); //protectRoute is used becz before uh snd msg they will see if user is authanticated or not

export default router;