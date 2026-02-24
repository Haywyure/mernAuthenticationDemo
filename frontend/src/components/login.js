// present a login page to the user, set cookies and allow user to create an account
// if they succeed in logging in, send them to the profile page

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

export default function Login() {
    const [loginForm, setLoginForm] = useState({
        username: "",
        password: ""
    })

    const navigate = useNavigate();

    async function onSubmit(e){
        e.preventDefault();

        console.log("getting login info...");
        const loginInfo = {
            username: loginForm.username,
            password: loginForm.password,
        }

        // ensure both username/password arent empty
        if (!loginInfo.username || !loginInfo.password){
            window.alert("Username and password are required!!");
            return;
        }

        // verify password has at least one special symbol
        let format = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
        if (!loginForm.password.match(format)){
            window.alert("Password is wrong!!");
            return;
        }

        // verify password length
        if (loginForm.password.length < 6){
            window.alert("Password is wrong!!");
            return;
        }



        console.log("getting user record...");
        // attempt to get the record for the user logging in
        const recordResponse = await fetch(`http://localhost:4000/login`,{
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(loginInfo)
        });
        if (!recordResponse.ok){
            const message = `Invalid Login: ${recordResponse.statusText}`;
            window.alert(message);
            return;
        }
        console.log("Setting session username..." + loginInfo.username);
        // set the session storage to the username
        window.sessionStorage.setItem("username", loginInfo.username);


        navigate("/profile");
    }

        function updateForm(value){
            return setLoginForm((prev) => {
                return { ...prev, ...value };
            })
        }

        return(
            <div>
                <p>Login</p>
                <form onSubmit={onSubmit}>
                    <div>
                        <label>Username: </label>
                        <input 
                            type="text" 
                            id="username" 
                            value={loginForm.username} 
                            onChange={(e) => updateForm({ username: e.target.value })} 
                        />
                    </div>

                    <div>
                        <label>Password: </label>
                        <input 
                            type="password" 
                            id="password" 
                            value={loginForm.password} 
                            onChange={(e) => updateForm({ password: e.target.value })} 
                        />
                    </div>

                    <br/>
                    <div>
                        <input type="submit" value="Login" />
                    </div>
                    
                </form>

                <button onClick={() => {navigate("/create")}}>Create Account</button>
            </div>
        );
    }
