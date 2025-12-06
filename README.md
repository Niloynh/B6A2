# 🚗 Vehicle Rental System API

This repository contains the backend API for a robust **Vehicle Rental
System**, designed to manage users, vehicles, and the booking process
securely and efficiently.

## 🌐 Project Links

  Category                  Link
  ------------------------- -------------------------------------
  **GitHub Repository**     https://github.com/Niloynh/B6A2
  **Live Deployment URL**   https://b6-assignment-2.vercel.app/

## ✨ Key Features

### 🔐 Authentication & Authorization

-   Supports **Admin** and **Customer** roles.
-   JWT-based authentication for secure access.
-   Customers can only create bookings for **their own authenticated
    ID**.

### 🚘 Vehicle Management (Admin Only)

-   Full CRUD (Create, Read, Update, Delete) for vehicles.
-   Manage details like:
    -   `vehicle_name`
    -   `daily_rent_price`
    -   `availability_status`

### 📅 Booking Process

-   Customers can rent available vehicles by selecting **start** and
    **end dates**.

-   Automatic price calculation:

        total_price = daily_rent_price × number_of_days

-   Booking Status Management:

    -   Customers can **cancel** active bookings before the rental start
        date.
    -   Admins can mark active bookings as **returned**.
    -   Auto-return endpoint for expired active bookings.

## 🛠️ Technology Stack

  Category         Technology            Purpose
  ---------------- --------------------- -------------------------------
  **Backend**      Node.js, Express.js   RESTful API server
  **Database**     PostgreSQL (pg)       ACID-compliant data store
  **Language**     TypeScript            Maintainability & type safety
  **Security**     JWT                   Authentication
  **Validation**   Joi                   Schema validation
  **Deployment**   Vercel                Hosting

## ⚙️ Setup & Local Usage

### Prerequisites

-   Node.js (LTS)
-   PostgreSQL
-   npm or Yarn

### 1. Installation

``` bash
git clone [Your GitHub Repo Link]
cd vehicle-rental-system
npm install
```

### 2. Environment Configuration

Create a `.env` file:

 # .env
PORT
DATABASE_URL
BCRYPT_SALT_ROUNDS
JWT_SECRET


### 3. Database Setup

``` bash
npm run migrate
```

### 4. Start the Server

``` bash
npm run dev
```

API URL:

    http://localhost:5000




## 📄 License

Open source and free to use.
