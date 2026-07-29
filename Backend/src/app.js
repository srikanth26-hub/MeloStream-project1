const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const authrouter = require("./routes/auth.routes");
const musicrouter = require("./routes/music.routes");

const app = express();

// Allow frontend domains to connect to this backend
app.use(cors({
    origin: [
        "http://localhost:5173", 
        "https://melo-stream-project1.vercel.app"
    ],
    credentials: true // Required for sending cookies (JWT)
}));

app.use(express.json());
app.use(cookieParser())


app.use('/api/auth', authrouter)
app.use('/api/music', musicrouter)


module.exports = app