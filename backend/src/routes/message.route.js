import express from "express";
import { 
    getMessages, getUsersForSidebar , getConversationsForSidebar,sendMessage ,
} from "../controllers/message.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
const router=express.Router();

router.use(protectRoute); //to protect the route if user is not logged in then he will not be able to see the messages

router.get("/users",getUsersForSidebar);
router.get("/conversations",getConversationsForSidebar);//to show in ur chats how many users r there
router.get("/:id",getMessages);
router.post("/send/:id",upload.single("media"),sendMessage); //user can send single file uh can use muliple also fr tht"upload.multiple"

export default router;