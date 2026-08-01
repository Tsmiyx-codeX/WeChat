//const express =require("express");
import express from "express";
import cors from "cors"; //CROSS-ORIGIN RESOURCE SHARING==>Browser Security rule
import "dotenv/config";

import fs from "fs";
import path from "path";

import { clerkMiddleware} from "@clerk/express";


import User from "./models/User.model.js";
import { connectDB } from "./lib/db.js";
import clerkwebhook from "./webhooks/clerk.webhook.js";



const app=express();
const PORT=process.env.PORT; //to listen to port num!
const FRONTEND_URL=process.env.FRONTEND_URL; //Url of rontend

const publicDir=path.join(process.cwd(),"public");

//its imp tht you do t parse the webhooks event data,it shoud be in raw format
app.post("/api/webhooks/clerk", (req, res) => {
  console.log("✅ WEBHOOK ROUTE HIT");
  res.status(200).send("Webhook is working");
});

//Middleware under app=express it should be always
app.use(express.json());
app.use(cors({ origin:FRONTEND_URL,credentials:true }));
app.use(clerkMiddleware());


app.get("/health",(req,res)=>{
    res.status(200).json({ ok: true });
});

//if PUBLIC DIR exitst or not check
if(fs.existsSync(publicDir)){
    app.use(express.static(publicDir))

    app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

app.listen(PORT, () => {
    connectDB();
    console.log("Server Running on Port:",PORT);

   if(process.env.NODE_ENV==="production") job.start();
    
});