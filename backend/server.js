//mongo db username/password
// chancemckay
// V8bpZ8324CZCKB6G

// connection string: mongodb+srv://chancemckay:<db_password>@cluster0.lhm0c0l.mongodb.net/

const express = require("express");
const app = express();
const cors = require("cors");

const session = require("express-session");
const MongoStore = require("connect-mongo");


require("dotenv").config({ path: "./config.env"});

const port = process.env.PORT;

app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET,HEAD,PUT,PATCH,POST,DELETE"],
    credentials: true,
    optionsSuccessStatus: 204,
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(session({
    secret: 'keyboard cat',
    saveUninitialized: false, // dont create session until needed
    resave: false, // only save on modify
    store: MongoStore.create({
        mongoUrl: process.env.ATLAS_URI
    })
}));
app.use(express.json());



const dbo = require("./db/conn");
app.use(require("./routes/record"));
app.use(require("./routes/session"));


app.get("/", (req, res) =>{
    res.send("hello world");
});

app.listen(port, () =>{
    
    dbo.connectToServer(function(err){
        if (err){
            console.err(err);
        }
    });

    console.log(`Server is running on port ${port}`);
});