import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { useNavigate } from "react-router-dom";

export default function Edit() {
    const [form, setForm] = useState({
        name: "",
        role: "",
        hashedPassword: "",
    });

    const params = useParams();
    const navigate = useNavigate();


    useEffect(() => {
        async function fetchData(){
            const id = params.id.toString();
            const response = await fetch(`http://localhost:4000/record/${id}`);
            if (!response.ok){
                const message = `An error occurred: ${response.statusText}`;
                window.alert(message);
                return;
            }

            const responseRecord = await response.json();

            // check if id exists
            if (!responseRecord){
                window.alert(`Record with id ${id} not found!!`)
                navigate("/");
            }

            setForm(responseRecord);
        }
        fetchData();
        return;
    }, 
    [params.id, navigate]);


    async function onSubmit(e){
        e.preventDefault();
        const editedPerson = {
            username: form.username,
            role: form.role,
            hashedPassword: form.hashedPassword
        };

        await fetch(`http://localhost:4000/update/${params.id}`, { 
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(editedPerson)
        })
        .catch(error => {
            window.alert(error);
            return;
        });
        navigate("/");
    }

    function updateForm(value){
        return setForm((prev) => {
            return { ...prev, ...value };
        })
    }

    return(
        <div>
            <p>Update Record</p>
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
                    <label>Password: </label>
                    <input 
                        type="text" 
                        id="hashedPassword" 
                        value={form.hashedPassword} 
                        onChange={(e) => updateForm({ hashedPassword: e.target.value })} 
                    />
                </div>

                <br/>
                <div>
                    <input type="submit" value="Update Record" />
                </div>
                
            </form>
        </div>
    );
}