import "dotenv/config"
import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import {auth} from "./routes/auth.js"

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res)=>{
    res.send("working");
});
app.use("api/auth", auth);


app.listen(3000, ()=>{
    console.log("Everything working properly on port 3000");
})

