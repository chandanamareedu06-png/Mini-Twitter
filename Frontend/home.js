
const token = localStorage.getItem("token");

const tweetsContainer = document.getElementById("tweetsContainer");
const message = document.getElementById("message");

// Check whether the user is logged in
if (!token) {
    window.location.href = "index.html";
}

// Fetch all tweets from backend
async function fetchTweets() {
    try {
        const response = await fetch("http://localhost:5000/api/tweets");

        const data = await response.json();

        if (response.ok) {
            displayTweets(data);
        } else {
            message.textContent = data.message || "Failed to load tweets";
        }

    } catch (error) {
        console.error("Fetch tweets error:", error);
        message.textContent = "Unable to load tweets";
    }
}

// Display tweets on the page
function displayTweets(data) {
    tweetsContainer.innerHTML = "";

    const tweets = data.data;

    if (!tweets || tweets.length === 0) {
        tweetsContainer.textContent = "No tweets available.";
        return;
    }
    
    tweets.forEach(tweet => {
        const tweetDiv = document.createElement("div");
        tweetDiv.className = "tweet-card";

        const username = tweet.username || `User ${tweet.user_id}`;
        const date = new Date(tweet.created_at).toLocaleString();

        const heading = document.createElement("h3");
        heading.textContent = username;

        const content = document.createElement("p");
        content.textContent = tweet.content;

        const details = document.createElement("small");
        details.textContent = date;

        const likes = document.createElement("p");
        likes.textContent = `❤️ ${tweet.likes_count || 0} Likes`;
        
        const likeBtn = document.createElement("button");
        likeBtn.className = "like-btn";

        checkLikeStatus(tweet.id, likeBtn);

        likeBtn.addEventListener("click", function () {
            toggleLike(tweet.id);
        });
        // Comment input
        const commentInput = document.createElement("textarea");
        commentInput.placeholder = "Write a comment...";
        commentInput.className = "comment-input";

        // Add comment button
        const commentBtn = document.createElement("button");
        commentBtn.textContent = "Comment";
        commentBtn.className = "comment-btn";

        commentBtn.addEventListener("click", function () {
            addComment(tweet.id, commentInput.value);
        });

        // Comments display area
        const commentsContainer = document.createElement("div");
        commentsContainer.className = "comments-container";
        fetchComments(tweet.id, commentsContainer);
        tweetDiv.append(
            heading,
            content,
            details,
            likes,
            likeBtn,
            commentInput,
            commentBtn,
            commentsContainer
        );

        
        
        if (Number(tweet.user_id) === Number(localStorage.getItem("userId"))) {

            // Edit button
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.className = "edit-btn";

            editBtn.addEventListener("click", function () {
                editTweet(tweet.id, tweet.content);
            });

            // Delete button
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", function () {
                deleteTweet(tweet.id);
            });

            tweetDiv.append(editBtn, deleteBtn);
        }


        tweetsContainer.appendChild(tweetDiv);
        console.log("Tweet owner:", tweet.user_id);
        console.log("Logged-in user:", localStorage.getItem("userId"));
    });
}

// Load tweets when page opens
fetchTweets();

// Create a new tweet
const postTweetBtn = document.getElementById("postTweetBtn");

postTweetBtn.addEventListener("click", async function () {

    const content = document.getElementById("tweetContent").value.trim();

    if (content === "") {
        message.textContent = "Tweet cannot be empty!";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/tweets", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                content: content
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Tweet posted successfully!";
            message.style.color = "green";

            document.getElementById("tweetContent").value = "";

            fetchTweets();

        } else {
            message.textContent = data.message || "Failed to post tweet";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Post tweet error:", error);
        message.textContent = "Unable to post tweet";
        message.style.color = "red";
    }
});


async function deleteTweet(tweetId) {

    const confirmDelete = confirm("Are you sure you want to delete this tweet?");

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/tweets/${tweetId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Tweet deleted successfully!";
            message.style.color = "green";

            fetchTweets();
        } else {
            message.textContent = data.message || "Failed to delete tweet";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Delete tweet error:", error);
        message.textContent = "Unable to delete tweet";
        message.style.color = "red";
    }
}

async function editTweet(tweetId, oldContent) {

    const newContent = prompt("Edit your tweet:", oldContent);

    // User clicked Cancel
    if (newContent === null) {
        return;
    }

    // Validate empty content
    if (newContent.trim() === "") {
        alert("Tweet cannot be empty!");
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/tweets/${tweetId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                content: newContent.trim()
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Tweet updated successfully!";
            message.style.color = "green";

            fetchTweets();
        } else {
            message.textContent = data.message || "Failed to update tweet";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Edit tweet error:", error);
        message.textContent = "Unable to update tweet";
        message.style.color = "red";
    }
}

async function toggleLike(tweetId) {
    try {
        // Check whether the logged-in user has already liked this tweet
        const statusResponse = await fetch(
            `http://localhost:5000/api/tweets/${tweetId}/like-status`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const statusData = await statusResponse.json();

        // If already liked, unlike it; otherwise, like it
        const method = statusData.is_liked ? "DELETE" : "POST";

        const response = await fetch(
            `http://localhost:5000/api/tweets/${tweetId}/like`,
            {
                method: method,
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {
            message.textContent = statusData.is_liked
            ? "Tweet unliked!"
            : "Tweet liked!";
            message.style.color = "green";

            // Refresh tweets to update the like count
            fetchTweets();
        } else {
            message.textContent = data.message || "Like action failed";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Like error:", error);
        message.textContent = "Unable to update like";
        message.style.color = "red";
    }
}


async function checkLikeStatus(tweetId, likeBtn) {
    try {
        const response = await fetch(
            `http://localhost:5000/api/tweets/${tweetId}/like-status`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {
            likeBtn.textContent = data.is_liked ? "❤️ Unlike" : "❤️ Like";
        }
    } catch (error) {
        console.error("Like status error:", error);
    }
}

//addComments
async function addComment(tweetId, content) {
    if (content.trim() === "") {
        alert("Comment cannot be empty!");
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/tweets/${tweetId}/comments`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    content: content.trim()
                })
            }
        );

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Comment added successfully!";
            message.style.color = "green";
            fetchTweets();
        } else {
            message.textContent = data.message || "Failed to add comment";
            message.style.color = "red";
        }

    } catch (error) {
        console.error("Add comment error:", error);
        message.textContent = "Unable to add comment";
        message.style.color = "red";
    }
}
//fetch Comments
async function fetchComments(tweetId, commentsContainer) {
    try {
        const response = await fetch(
            `http://localhost:5000/api/tweets/${tweetId}/comments`
        );

        const data = await response.json();

        if (response.ok) {
            commentsContainer.innerHTML = "";

            const comments = data.data;

            if (!comments || comments.length === 0) {
                commentsContainer.textContent = "No comments yet.";
                return;
            }

            comments.forEach(comment => {
                const commentDiv = document.createElement("div");
                commentDiv.className = "comment";

                const commentText = document.createElement("p");
                commentText.textContent =
                    `${comment.username}: ${comment.content}`;

                commentDiv.appendChild(commentText);

                // Show Delete button only for the user's own comments
                if (Number(comment.user_id) === Number(localStorage.getItem("userId"))) {
                    const deleteBtn = document.createElement("button");
                    deleteBtn.textContent = "Delete";
                    deleteBtn.className = "delete-btn";

                    deleteBtn.addEventListener("click", function () {
                        deleteComment(comment.id, comment.tweet_id);
                    });

                    commentDiv.appendChild(deleteBtn);
                }

                commentsContainer.appendChild(commentDiv);
            });
        }
    } catch (error) {
        console.error("Fetch comments error:", error);
    }
}
//delete Comment
async function deleteComment(commentId, tweetId) {
    const confirmDelete = confirm("Are you sure you want to delete this comment?");

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/comments/${commentId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Comment deleted successfully!";
            message.style.color = "green";

            fetchTweets();
        } else {
            message.textContent = data.message || "Failed to delete comment";
            message.style.color = "red";
        }
    } catch (error) {
        console.error("Delete comment error:", error);
        message.textContent = "Unable to delete comment";
        message.style.color = "red";
    }
}

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");

    window.location.href = "index.html";
});