const express = require("express");
const routes = express.Router();

routes.route("/session_set").get((req, res) => {
    console.log("in session set, session is: " + JSON.stringify(req.session));

    let status = "";

    if (!req.session.username){
        req.session.username = "chance";
        status = "Session set";
        console.log(status);
    }

    status = "Session already exists";
    console.log(status);

    const resultObj = {status: status }

    res.json(resultObj);
})

routes.route("/session_get").get((req, res) => {
    console.log("in session get, session is: " + JSON.stringify(req.session));

    let status = "";

    if (!req.session.username){
        status = "No session set";
        console.log(status);
    }

    status = `Session username: ${req.session.username}`;
    console.log(status);

    const resultObj = {status: status }

    res.json(resultObj);
})

routes.route("/session_delete").get((req, res) => {
    console.log("in session delete, session is: " + JSON.stringify(req.session));
    req.session.destroy();

    let status = "No session set";


    console.log(status);

    const resultObj = {status: status }

    res.json(resultObj);
})

module.exports = routes;