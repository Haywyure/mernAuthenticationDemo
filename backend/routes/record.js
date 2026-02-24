    const express = require("express");
    const crypto = require('crypto');

    // recordRoutes is an instance of the express router.
    // We use it to define our routes.
    // The router will be added as a middleware and will take control of requests starting with path /record.
    const recordRoutes = express.Router();

    // This will help us connect to the database
    const dbo = require("../db/conn");

    // This helps convert the id from string to ObjectId for the _id.
    const ObjectId = require("mongodb").ObjectId;

    

    let currName = "";


    // function to hash passwords
    function passwordHasher(password){
        let salt = crypto.randomBytes(128).toString('base64');
        let iterations = 10000;
        let hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha256').toString('hex');

        return ({
            salt: salt,
            hash: hash,
            iterations: iterations
        });
    }

    function validatePassword(passwordAttempt, savedHash, savedSalt, savedIterations){
        return savedHash == crypto.pbkdf2Sync(passwordAttempt, savedSalt, savedIterations, 64, 'sha256').toString('hex');
    }


    // This section will help you get a list of all the records.
    recordRoutes.route("/record").get(async (req, res) => {
    try{
        let db_connect = dbo.getDb("authentication");
        const result = await db_connect.collection("authentication").find({}).toArray();
        res.json(result);
    } catch (err){
        res.status(500).json({error: err.message});
    }
    });

    // Get user by username (for profile page)
    recordRoutes.route("/record/:username").get(async (req, res) => {
        try{
            let db_connect = dbo.getDb("authentication");
            let myquery = { username: req.params.username };
            const result = await db_connect.collection("authentication").findOne(myquery);
            
            if (!result) {
                res.status(404).json({error: "User not found"});
                return;
            }
            
            res.json(result);
        } catch (err){
            res.status(500).json({error: err.message});
        }
    });

    // attempt to login to a specific record
    recordRoutes.route("/login").post(async (req, res) => {
    try{
        let db_connect = dbo.getDb("authentication");
        let myquery = { username: req.body.username };

        console.log("looking for username and password combo...");

        const result = await db_connect.collection("authentication").findOne(myquery);
        if (!result){
            res.status(401).json({error: "Invalid username"})
            return;
        }



        console.log("User found, validating password...");
        console.log("Stored hash:", result.hashedPassword.hash);
        console.log("Stored salt:", result.hashedPassword.salt);
        console.log("Stored iterations:", result.hashedPassword.iterations);
        
        // Generate hash from login attempt
        const attemptHash = crypto.pbkdf2Sync(
            req.body.password, 
            result.hashedPassword.salt, 
            result.hashedPassword.iterations, 
            64, 
            'sha512'
        ).toString('hex');
        
        console.log("Generated hash from attempt:", attemptHash);
        console.log("Hashes match:", attemptHash === result.hashedPassword.hash);



        // validate password
        console.log("verfing password...");
        if (!validatePassword(req.body.password, result.hashedPassword.hash, result.hashedPassword.salt, result.hashedPassword.iterations)){
            res.status(401);
            res.json({error: "Invalid password"});
            return;
        }
        console.log("user " + req.body.username + " logged in");

        req.session.username = req.body.username;
        req.session.role = result.role;

        currName = req.body.username;

        res.json({
            username: result.username,
            role: result.role,
        })

    } catch (err){
        res.status(500).json({error: err.message});
    }
    });

    // This section will help you create a new record.
    recordRoutes.route("/record/add").post(async (req, res) => {
        console.log("attempting to add new user...");
        try{

            console.log("adding new user...");
            let db_connect = dbo.getDb("authentication");
            console.log("checking for existing user...");
            console.log(req.body);
            console.log(req.body.username);
            console.log(req.body.hashedPassword);
            console.log(req.body.role);
            // try to find an matching username, prevent adding duplicate
            let existingUser = await db_connect.collection("authentication").findOne({ username: req.body.username });
            console.log("looked for existing user...");
            if (existingUser){
                res.status(400).json({error: "Username exists, select a different one"})
                return;
            }

            console.log("hashing password...")
            let passwordhash = passwordHasher(req.body.hashedPassword);

            let myobj = {
                username: req.body.username,
                hashedPassword: passwordhash,
                role: req.body.role

            };
            
            console.log(myobj);
            console.log("inserting user to mongostore...")
            const result = await db_connect.collection("authentication").insertOne(myobj);

            req.session.username = req.body.username;
            req.session.role = req.body.role;

            res.json({success: true, username: req.body.username, role: req.body.role});

        }
        catch(err){
            res.status(500).json({error: err.message});
        }
    });


    // This section will help you update a record by id.
    recordRoutes.route("/update/:id").put(async (req, res) => {
    try{
        let db_connect = dbo.getDb("authentication");
        let myquery = { _id: new ObjectId(req.params.id) };
        let newFields = {
            username: req.body.username,
            role: req.body.role,
        };

        if (req.body.hashedPassword) {
            newFields.hashedPassword = passwordHasher(req.body.hashedPassword);
        }

        let newvalues = { $set: newFields };

        const result = await db_connect.collection("authentication").updateOne(myquery, newvalues);
        console.log("1 document updated")

        res.json(result)
    }
    catch(err){
        res.status(500).json({error: err.message});
    }
});

    // This section will help you delete a record
    recordRoutes.route("/:id").delete(async (req, res) => {
        try{
            let db_connect = dbo.getDb("authentication");
            let myquery = { _id: new ObjectId(req.params.id) };
            const result = await db_connect.collection("authentication").deleteOne(myquery);
            console.log("1 document deleted");
            res.json(result);
        }
        catch(err){
            res.status(500).json({error: err.message});
        }
    });

    module.exports = recordRoutes;