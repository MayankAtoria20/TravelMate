# 🌍 TravelMate – AI-Powered Travel Planner

An intelligent travel planning web application that helps users explore destinations, generate personalized travel itineraries, check weather information, and manage their trips in one place.

TravelMate combines modern web technologies with Google's Gemini AI to simplify travel planning and provide a better user experience.

## ✨ Features

- 🤖 **AI-Powered Itinerary Generation:** Generate personalized travel itineraries using Google Gemini AI.
- 🌎 **Explore Destinations:** Discover travel destinations and explore available information.
- 🌤️ **Weather Information:** Access weather information for travel destinations.
- 🔐 **User Authentication:** Secure registration and login using JWT authentication.
- 💾 **Trip Management:** Save and manage personalized travel plans.
- 💰 **Budget Planning:** Organize trips based on travel budgets.
- 📱 **Responsive Interface:** User-friendly React-based interface.
- 🔄 **Fallback Itinerary:** Built-in itinerary templates when Gemini AI is unavailable.

## 🛠️ Technology Stack
<p align="left">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />
</p>

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MySQL 8.0+
- mysql2

**Authentication & AI**
- JSON Web Token (JWT)
- bcrypt
- Google Gemini API

## 📁 Project Structure

```text
TravelMate/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── schema.sql
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js 18 or newer
- MySQL 8.0 or newer
- Git
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/MayankAtoria20/TravelMate.git
cd TravelMate
```

### 2. Create the MySQL Database

Start your MySQL server and execute:

```sql
CREATE DATABASE travelmate
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Alternatively, import `server/schema.sql`.

The backend also creates the required `users` and `trips` tables automatically after connecting to MySQL.

### 3. Configure the Backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure your environment variables.

Configure your MySQL credentials and JWT secret.

Add your Gemini API key if you want AI-generated itineraries.

**Important:** Never upload your `.env` file or expose your API keys.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### 4. Configure the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite (normally):

```text
http://localhost:5173
```

The frontend uses Vite to forward `/api` requests to the backend running on port 5000.

## 🗄️ Database Design

TravelMate uses MySQL with two primary tables:

**Users Table**
- User account name
- Unique email address
- Bcrypt password hash
- Timestamps

**Trips Table**
- User ID
- Destination
- Number of days
- Budget
- Interests (JSON)
- Itinerary plan (JSON)
- Timestamps

### Database Security

- Passwords are stored as bcrypt hashes.
- JWT authentication protects user-specific operations.
- Parameterized SQL queries help prevent SQL injection.
- Users can only access or delete their own saved trips.
- Foreign key constraints maintain relational integrity.

## 🔑 Environment Variables

Configure the following variables in `server/.env`:

| Variable | Description |
|---|---|
| `DB_HOST` | MySQL server host |
| `DB_PORT` | MySQL server port |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | Database name |
| `DB_CONNECTION_LIMIT` | Database connection pool size |
| `JWT_SECRET` | Secret used for JWT authentication |

Add your Gemini API key using the variable specified in `server/.env.example`.

## 🚀 Future Enhancements

- Integration with hotel and flight booking services.
- Interactive destination maps.
- More advanced AI-based travel recommendations.
- Multi-currency budget conversion.
- Collaborative trip planning.
- Travel expense tracking.

## 📌 Important Notes

- The original MongoDB/Mongoose implementation has been converted to MySQL using `mysql2`.
- Existing MongoDB records are not automatically migrated.
- A MySQL database must be provisioned separately for deployment.
- `server/render.yaml` documents the required Render environment variables but does not provision an external MySQL database.

## 👨‍💻 Author

## 📸 Application Screenshots

### 🏠 Home Page
![TravelMate Home](screenshots/home.png)

### 🌍 Explore Destinations
![Explore Destinations](screenshots/explore.png)

### 🤖 AI Travel Assistant
![AI Travel Assistant](screenshots/AI_trip.png)

### 🗓️ Generated AI Itinerary
![Generated AI Itinerary](screenshots/Generated%20AI%20Itinerary.png)

### ✈️ My Trips
![My Trips](screenshots/My%20Trips.png)

### 📊 Dashboard
![TravelMate Dashboard](screenshots/Dashboard.png)

## 📄 License

This project is available for educational and portfolio purposes.