**Live demo:**   https://mini-twitter-ksln.onrender.com/index.html

Registration requires a college email. The first load may take about a minute.

# Mini Twitter – Full Stack Application

## Project Overview

Mini Twitter is a simple full-stack social media application inspired by Twitter. Users can register, log in, create tweets, view tweets, like and unlike tweets, and interact with other users through comments.

The application provides a user profile where users can view their personal information and their tweets.

## Features

- User Registration and Login
- JWT-based Authentication
- Create, Read, Update and Delete Tweets
- View All Tweets
- Like and Unlike Tweets
- Add, View and Delete Comments
- User Profile
- View Personal Tweets
- Ownership-based Authorization
- Responsive User Interface
- Campus mode: registration limited to college email addresses
- Placement experience posts with company search
- Home feed ranked by most likes

## Technologies Used

## Database Design

## REST API Endpoints

Base URL: `http://localhost:5000`

### User APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users/register` | Register a new user |
| POST | `/api/users/login` | Login user |
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get user profile |
| GET | `/api/users/:id/tweets` | Get tweets of a user |
### Placement APIs (login required)

| Method | Endpoint          | Description                  |
| ------ | ----------------- | ---------------------------- |
| GET    | `/api/placements` | List or search experiences   |
| POST   | `/api/placements` | Share a placement experience |

### Tweet APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tweets` | Create a tweet |
| GET | `/api/tweets` | Get all tweets |
| GET | `/api/tweets/:id` | Get a tweet by ID |
| PUT | `/api/tweets/:id` | Update a tweet |
| DELETE | `/api/tweets/:id` | Delete a tweet |

### Like APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tweets/:id/like` | Like a tweet |
| DELETE | `/api/tweets/:id/like` | Unlike a tweet |
| GET | `/api/tweets/:id/likes` | Get total likes |
| GET | `/api/tweets/:id/like-status` | Check whether the logged-in user liked a tweet |
| GET | `/api/tweets/:id/likes/users` | Get users who liked a tweet |

### Comment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tweets/:id/comments` | Add a comment |
| GET | `/api/tweets/:id/comments` | Get comments of a tweet |
| DELETE | `/api/comments/:id` | Delete a comment |

### Authentication and Authorization

- JWT is used to authenticate users.
- Protected APIs require a valid JWT token.
- Users can update or delete only their own tweets.
- Users can delete only their own comments.
- Passwords are hashed using bcryptjs before storing them in the database.

Database Name: `mini_twitter`

The application uses four MySQL tables.

### 1. users
Stores registered user information.

| Column | Description |
|---|---|
| id | Primary key |
| username | User's name |
| email | User's email |
| password | Hashed password |
| created_at | Account creation time |

### 2. tweets
Stores tweets created by users.

| Column | Description |
|---|---|
| id | Primary key |
| content | Tweet content |
| user_id | Foreign key referencing users(id) |
| created_at | Tweet creation time |
| updated_at | Last update time |

### 3. likes
Stores likes given by users to tweets.

| Column | Description |
|---|---|
| id | Primary key |
| user_id | Foreign key referencing users(id) |
| tweet_id | Foreign key referencing tweets(id) |
| created_at | Like creation time |

A unique constraint on `(user_id, tweet_id)` prevents a user from liking the same tweet more than once.

### 4. comments
Stores comments posted on tweets.

| Column | Description |
|---|---|
| id | Primary key |
| content | Comment content |
| user_id | Foreign key referencing users(id) |
| tweet_id | Foreign key referencing tweets(id) |
| created_at | Comment creation time |

### Table Relationships

- One user can create multiple tweets.
- One user can like multiple tweets.
- One tweet can receive likes from multiple users.
- One user can write multiple comments.
- One tweet can have multiple comments.

The `likes` table connects users and tweets, while the `comments` table stores comments associated with users and tweets.

### Frontend
- HTML
- CSS
- JavaScript
- Fetch API

### Backend
- Node.js
- Express.js
- REST APIs
- JWT (JSON Web Token)
- bcryptjs

### Database
- MySQL
- mysql2

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub
- Live Server
