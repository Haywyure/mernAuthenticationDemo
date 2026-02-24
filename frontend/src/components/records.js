import React, { useState, useEffect } from 'react';


const Record = (props) => (
    <tr>
        <td>{props.record.username}</td>
        <td>{props.record.role}</td>
    </tr>
);


export default function Records(){
    const [record, setRecord] = useState(null);

    useEffect(() => {
        async function getRecords(){
            const response = await fetch(`http://localhost:4000/session_get`, {
                credentials: "include",
            });
            if (!response.ok){
                const message = `An error occurred: ${response.statusText}`;
                window.alert(message);
                return;
            }

            // fetch the record of the user that is logged in
            // using the username stored in session storage
            const username = window.sessionStorage.getItem("username");

            if (!username){ // if no username is in session storage, go back to login page
                console.log("no username found in session storage");
                window.location.href='/';
            }

            const responseUser = await fetch(`http://localhost:4000/record/${username}`,{
                method: "GET",
                credentials: "include",
            });
            if (!responseUser.ok){
                const message = `An error occurred: ${responseUser.statusText}`;
                window.alert(message);
                return;
            }

            const responseRecords = await responseUser.json();
            setRecord(responseRecords);
        }
        getRecords();
        return;
    }, 
    []);


    return(
        <div>
            <input type="button" value="Log Out" onClick={() => {
                // remove the username from session storage to log out
                window.sessionStorage.clear();
                window.location.href='/session_delete';
                }} />
            <h3>User Info</h3>
            {record ? (
                <table style={{marginTop: 20}}>                
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Role</th>
                        </tr>
                    </thead>
                    <tbody>
                        <Record record={record} />
                    </tbody>
                </table>
            ) : (
                <p>Loading...</p>
            )}

        </div>
    );
}