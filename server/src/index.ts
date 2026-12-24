import express from "express"
import cors from "cors"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res)=>{
    res.send("working");
});


app.listen(3000, ()=>{
    console.log("Everything working properly on port 3000");
})

