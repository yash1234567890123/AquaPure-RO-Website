async function login() {

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {
        alert("Please enter your username and password.");
        return;
    }

    try {

       const response = await fetch(
    "https://aquapure-ro-website.onrender.com/admin/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            if (response.status === 429) {
                alert("Too many login attempts. Please try again later.");
            } else if (response.status === 401) {
                alert("Invalid username or password.");
            } else {
                alert(data.message || "Login failed.");
            }

            return;
        }

        if (!data.token) {
            alert("Login failed: Authentication token missing.");
            return;
        }

        sessionStorage.setItem("adminToken", data.token);

        window.location.href = "admin.html";

    } catch (error) {

        console.error("Login request failed:", error);

        alert("Unable to connect to the backend server.");

    }
}