# Tourist Safety Monitoring & Incident Response System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A comprehensive, full-stack solution designed to enhance tourist safety through real-time monitoring, emergency response coordination, and location-based alerts. This system provides a robust platform for both tourists and authorities to ensure a safe travel experience.

## 🚀 Overview

The **Tourist Safety System** is a dual-component application comprising:
1.  **Backend**: A high-performance Express.js server managing authentication, data persistence (SQLite), and real-time communication.
2.  **Frontend**: A modern React-based dashboard providing an intuitive interface for monitoring, alerts, and emergency services.

## ✨ Key Features

-   🚨 **Real-time SOS System**: Instant emergency alert triggering with precise geolocation sharing.
-   🗺️ **Interactive Geofencing**: Monitoring of tourist movement within designated safe zones.
-   📊 **Unified Dashboard**: Real-time visualization of safety incidents and tourist distribution.
-   🔔 **Dynamic Alerting**: Push notifications for localized safety concerns and weather warnings.
-   🛡️ **Authority Interface**: Specialized tools for emergency responders to coordinate actions.
-   🤖 **AI Assistance**: Integrated support for safety inquiries and automated anomaly detection.

## 🛠️ Technology Stack

### Backend
-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Database**: SQLite with Sequelize ORM
-   **Communication**: Socket.io for bi-directional real-time updates
-   **Security**: JWT Authentication, bcrypt password hashing, Helmet for secure headers

### Frontend
-   **Library**: React 18
-   **Styling**: Styled Components
-   **Routing**: React Router v6
-   **Visualization**: Recharts
-   **State Management**: React Context API
-   **Icons**: React Icons (Fa, Hi, etc.)

## 📦 Project Structure

```text
Tourist_Safety/
├── backend/            # Express.js Server
│   ├── src/
│   │   ├── controllers/ # Request logic
│   │   ├── routes/      # API endpoints
│   │   ├── models/      # Data schemas
│   │   └── server.js    # Entry point
│   └── database/       # SQLite storage
└── tourist-safety/     # React Frontend
    ├── src/
    │   ├── components/ # Reusable UI
    │   ├── pages/      # View components
    │   ├── contexts/   # Global state
    │   └── services/   # API integration
    └── public/         # Static assets
```

## 🚀 Getting Started

### Prerequisites
-   Node.js (v18+ recommended)
-   npm or yarn

### 1. Setup Backend
```bash
cd backend
npm install
npm run dev
```
*Backend will run on `http://localhost:4000`*

### 2. Setup Frontend
```bash
cd tourist-safety
npm install
npm run dev
```
*Frontend will run on `http://localhost:3000`*

## 📝 Environment Variables

Ensure you have `.env` files in both `backend/` and `tourist-safety/` directories. Refer to `.env.example` in each folder for required keys (JWT secrets, API URLs, etc.).

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
**Smart Tourist Safety Monitoring & Incident Response System** - *Enhancing travel security with technology.*
