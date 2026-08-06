//const express =require("express");
import express from "express";
import cors from "cors"; //CROSS-ORIGIN RESOURCE SHARING==>Browser Security rule
import "dotenv/config";

import fs from "fs";
import path from "path";

import { clerkMiddleware} from "@clerk/express";


import User from "./models/User.model.js";
import { connectDB } from "./lib/db.js";
import job from "./lib/cron.js";
import clerkwebhook from "./webhooks/clerk.webhook.js";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { app,server } from "./lib/socket.js";


const PORT=process.env.PORT; //to listen to port num!
const FRONTEND_URL=process.env.FRONTEND_URL; //Url of rontend

const publicDir=path.join(process.cwd(),"public");

// it's important that you don't parse the webhook event data, it should be in the raw format
app.use("/api/webhooks/clerk", express.raw({ type: "application/json" }), clerkwebhook);

//Middleware under app=express it should be always
app.use(express.json());
app.use(cors({ origin:FRONTEND_URL,credentials:true }));
app.use(clerkMiddleware());


app.get("/health",(req,res)=>{
    res.status(200).json({ ok: true });
});
app.get("/test", (req,res)=>{
    res.json({message:"backend working"});
});

app.use("/api/auth",authRoutes);
app.use("/api/messages",messageRoutes);

//if PUBLIC DIR exitst or not check
if(fs.existsSync(publicDir)){
    app.use(express.static(publicDir))

    app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

server.listen(PORT, () => {
    connectDB();
    console.log("Server Running on Port:",PORT);

   if(process.env.NODE_ENV==="production") job.start();
    
});