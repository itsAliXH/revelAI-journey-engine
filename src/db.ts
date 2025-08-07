import mongoose from "mongoose";

export const connectDB = async (url : string) => {
    try{
        await mongoose.connect(url)
        console.log("Connected to MongoDB....");
    }
    catch(err){
        console.log("MongoDB connection error...", err);
        process.exit(1);
    }
}

export default connectDB;