import express from "express";
import { connectDB } from "./db"
import router from "./routers/journey.routers.";


const app = express();
app.use(express.json())

app.use('/api/v1/journey', router )

const URL = "mongodb+srv://forlogin:dzOOjVLoU9vfszrS@cluster0.vgl4xcu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const start = async() =>{
    if(!URL){
        throw new Error("MONGO_URL is required");
    }
    await connectDB(URL);

    app.listen(3000, () => console.log("Server is running in port 3000"))
}

start();