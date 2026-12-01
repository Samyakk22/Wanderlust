# 🌍 Wanderlust

A full-stack, Airbnb-inspired web application where users can explore, list, and review unique stays around the world. Built with Node.js, Express, MongoDB, and EJS following the MVC pattern.

![Node.js](https://img.shields.io/badge/Node.js-22.17.0-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue)

---

## 📌 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Seeding](#-database-seeding)
- [Utility Scripts](#-utility-scripts)
- [Security & Validation](#-security--validation)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Author](#-author)

---

## ✨ Features

- **User authentication**: sign up, log in, and log out using Passport.js (local strategy) with hashed passwords.
- **Listings (CRUD)**: create, view, edit, and delete property listings.
- **Image uploads**: listing images are uploaded and stored on Cloudinary via Multer.
- **Reviews**: logged-in users can leave reviews on listings; authors can delete their own reviews.
- **Maps & geocoding**: listing locations are converted to coordinates using the Mapbox SDK.
- **Authorization**: only the owner of a listing (or the author of a review) can modify or delete it.
- **Flash messages**: instant success and error feedback using `connect-flash`.
- **Persistent sessions**: sessions are stored in MongoDB with `connect-mongo`.
- **Server-side validation**: request payloads validated with Joi.
- **Centralized error handling**: custom error class and async wrapper for clean controller code.
- **Reusable EJS layouts**: shared boilerplate, navbar, and footer using `ejs-mate`.

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js 22.17.0 |
| Framework | Express 5 |
| Database | MongoDB with Mongoose |
| Templating | EJS + ejs-mate |
| Auth | Passport.js, passport-local, passport-local-mongoose |
| Sessions | express-session, connect-mongo, connect-flash |
| File Uploads | Multer, multer-storage-cloudinary, Cloudinary |
| Maps | Mapbox SDK (`@mapbox/mapbox-sdk`) |
| Validation | Joi |
| Misc | method-override, dotenv |

---

## 📁 Project Structure

```
Wanderlust/
├── controllers/            # Route handler logic (listings, reviews, users)
├── init/                   # Database seed data and seeding script
├── models/                 # Mongoose schemas (Listing, Review, User)
├── public/                 # Static assets (CSS, JS, images)
├── routes/                 # Express routers
├── utils/                  # Helpers (ExpressError, wrapAsync)
├── views/                  # EJS templates (layouts, includes, listings, users)
├── app.js                  # Application entry point
├── cloudConfig.js          # Cloudinary + Multer storage configuration
├── middleware.js           # Auth, ownership, and validation middleware
├── schema.js               # Joi validation schemas
├── backfillListingFields.js  # One-off migration: backfill new listing fields
├── updateOldListings.js      # One-off migration: update legacy listings
└── package.json
```

---

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Samyakk22/Wanderlust.git
cd Wanderlust

# 2. Install dependencies
npm install

# 3. Create your environment file (see below)
touch .env

# 4. Start the server
node app.js
```

Then open the app in your browser at the port configured in `app.js` (e.g. `http://localhost:8080`).

---

## 🔐 Environment Variables

Create a `.env` file in the project root:

```env
# Database
ATLASDB_URL=your_mongodb_connection_string

# Session
SECRET=your_session_secret

# Cloudinary
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

# Mapbox
MAP_TOKEN=your_mapbox_access_token
```

## 🌱 Database Seeding

To populate the database with sample listings:

```bash
node init/index.js
```

---

## 👤 Author

**Samyak**
GitHub: [@Samyakk22](https://github.com/Samyakk22)

---

⭐ If you found this project useful, consider giving it a star!
