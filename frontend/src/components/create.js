import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

export default function Create() {
    const [form, setForm] = useState({
        username: "",
        role: "",
        hashedPassword: ""
    });

    const navigate = useNavigate();

    async function onSubmit(e){
        e.preventDefault();
        const newPerson = {...form};

        // verify matching passwords
        if (form.hashedPassword !== form.hashedPassword2){
            window.alert("Passwords do not match!!");
            return;
        }

        
        // verify password has at least one special symbol
        let format = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
        if (!form.hashedPassword.match(format)){
            window.alert("Password missing a symbol!!");
            return;
        }

        // verify password length
        if (form.hashedPassword.length < 6){
            window.alert("Password is too short!!");
            return;
        }


        const response = await fetch("http://localhost:4000/record/add", { 
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(newPerson)
        })
        .catch(error => {
            window.alert(error);
            return;
        });

        if (!response.ok){
            const message = `An error occured: ${response.statusText}`;
            window.alert(message);
            return;
        }

        // log user in with the new account and send them to the main page
        console.log("logging in with new account...")
        window.sessionStorage.setItem("username", form.username);
        window.sessionStorage.setItem("role", form.role);

        // clear form
        setForm({username: "",
        role: "",
        hashedPassword: ""});

            
        // go to the profile page
        console.log("Navigating to profile page...")
        navigate("/profile");
    }

    function updateForm(value){
        return setForm((prev) => {
            return { ...prev, ...value };
        })
    }

    return(
        <div>
            <p>Create Account</p>
            <form onSubmit={onSubmit}>
                <div>
                    <label>Username: </label>
                    <input 
                        type="text" 
                        id="username" 
                        value={form.username} 
                        onChange={(e) => updateForm({ username: e.target.value })} 
                    />
                </div>

                <div>
                    <label>Role: </label>
                    <input 
                        type="text" 
                        id="role" 
                        value={form.role} 
                        onChange={(e) => updateForm({ role: e.target.value })} 
                    />
                </div>

                 <div>
                    <label>Password, include at least one special symbol and 6 characters: </label>
                    <input 
                        type="password" 
                        id="hashedPassword" 
                        value={form.hashedPassword} 
                        onChange={(e) => updateForm({ hashedPassword: e.target.value })} 
                    />
                </div>

                <div>
                    <label>Resubmit Password: </label>
                    <input 
                        type="password" 
                        id="hashedPassword2" 
                        value={form.hashedPassword2} 
                        onChange={(e) => updateForm({ hashedPassword2: e.target.value })} 
                    />
                </div>

                <br/>
                <div>
                    <input type="submit" value="Create Account" />
                    
                </div>
                <button onClick={() => {navigate("/")}}>Login</button>
            </form>
        </div>
    );
}