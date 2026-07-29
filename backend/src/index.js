//const express =require("express");
import express from "express";

import "dotenv/config";

const app=express();

const PORT=process.env.PORT //to listen to port num!

app.listen(PORT, () => {
    console.log("Server Running on Port:",PORT);
});