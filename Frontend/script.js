
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    try {
        const response = await fetch("http://localhost:5000/api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("userId", data.data.id);
            localStorage.setItem("username", data.data.username);

            message.textContent = "Login successful!";
            message.style.color = "green";

            // Redirect to Home Feed
            setTimeout(() => {
                window.location.href = "home.html";
            }, 500);
        } else {
            message.textContent = data.message || "Login failed";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Login error:", error);
        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
});
