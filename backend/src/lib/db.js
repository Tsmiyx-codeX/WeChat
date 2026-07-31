import mongoose from "mongoose";

export async function connectDB() {
    try{
        const mongoUri = process.env.MONGO_URI;

        if(!mongoUri){
            throw new Error("MONGO_URI is required");
        }

       const conn = await mongoose.connect(mongoUri);

        console.log("MongoDB Connected",conn.connection.host);

    }
    catch(error){
        console.error("MongoDB connection Error:",error.message);
        process.exit(1); //1 Means=Failed && 0 Means= Success

    }
    
}