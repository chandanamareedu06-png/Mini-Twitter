
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    try {
        const response = await fetch("http://localhost:5000/api/users/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Registration successful! You can now login.";
            message.style.color = "green";
            registerForm.reset();
        } else {
            message.textContent = data.message || "Registration failed";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Registration error:", error);
        message.textContent = "Unable to connect to server";
        message.style.color = "red";
    }
});
