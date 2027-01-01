const token = localStorage.getItem("token");
const userId = localStorage.getItem("userId");

const profileDetails = document.getElementById("profileDetails");
const myTweets = document.getElementById("myTweets");

// Check whether the user is logged in
if (!token || !userId) {
    window.location.href = "index.html";
}

// Fetch user profile
async function fetchProfile() {
    try {
        const response = await fetch(
            `/api/users/${userId}`
        );

        const data = await response.json();

        if (response.ok) {
            const user = data.data;
             profileDetails.innerHTML = "";

            const name = document.createElement("h2");
            name.textContent = user.username;
            profileDetails.appendChild(name);

            [
                `Total Tweets: ${user.total_tweets}`,
                `Total Likes: ${user.total_likes}`
            ].forEach(text => {
                const line = document.createElement("p");
                line.textContent = text;
                profileDetails.appendChild(line);
            });
        } else {
            profileDetails.textContent =
                data.message || "Unable to load profile";
        }

    } catch (error) {
        console.error("Profile error:", error);
        profileDetails.textContent = "Unable to connect to server";
    }
}

// Fetch tweets posted by the logged-in user
async function fetchMyTweets() {
    try {
        const response = await fetch(
            `/api/users/${userId}/tweets`
        );

        const data = await response.json();

        if (response.ok) {
            myTweets.innerHTML = "";

            const tweets = data.tweets;

            if (!tweets || tweets.length === 0) {
                myTweets.textContent = "You haven't posted any tweets yet.";
                return;
            }

            tweets.forEach(tweet => {
                const tweetDiv = document.createElement("div");
                tweetDiv.className = "tweet-card";

                const content = document.createElement("p");
                content.textContent = tweet.content;

                const date = document.createElement("small");
                date.textContent =
                    new Date(tweet.created_at).toLocaleString();

                tweetDiv.append(content, date);
                myTweets.appendChild(tweetDiv);
            });

        } else {
            myTweets.textContent =
                data.message || "Unable to load tweets";
        }

    } catch (error) {
        console.error("My tweets error:", error);
        myTweets.textContent = "Unable to load your tweets";
    }
}

// Load profile information and tweets
fetchProfile();
fetchMyTweets();