const token = localStorage.getItem("token");
if (!token) window.location.href = "index.html";

const byId = (id) => document.getElementById(id);
const message = byId("message");

async function api(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "index.html";
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
}

function addText(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
    return element;
}

async function loadPosts() {
    try {
        const company = encodeURIComponent(byId("search").value.trim());
        const posts = await api(`/api/placements?company=${company}`);
        const container = byId("postsContainer");
        container.innerHTML = "";

        if (posts.length === 0) {
            container.textContent = "No experiences found.";
            return;
        }

        posts.forEach((post) => {
            const card = document.createElement("div");
            card.className = "tweet-card";

            addText(card, "h3", `${post.company} - ${post.role}`);
            addText(card, "p", post.experience).style.whiteSpace = "pre-line";
            addText(card, "small", `${post.username}, ${new Date(post.created_at).toLocaleDateString()}`);

            container.appendChild(card);
        });
    } catch (error) {
        message.textContent = error.message;
    }
}

byId("postBtn").addEventListener("click", async () => {
    const body = {
        company: byId("company").value.trim(),
        role: byId("role").value.trim(),
        experience: byId("experience").value.trim()
    };

    if (!body.company || !body.role || !body.experience) {
        message.textContent = "All fields are required";
        return;
    }

    try {
        await api("/api/placements", { method: "POST", body: JSON.stringify(body) });
        ["company", "role", "experience"].forEach((id) => (byId(id).value = ""));
        message.textContent = "Experience shared!";
        loadPosts();
    } catch (error) {
        message.textContent = error.message;
    }
});

byId("search").addEventListener("input", loadPosts);
loadPosts();