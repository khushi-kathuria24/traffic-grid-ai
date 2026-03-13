# Dynamic AI Traffic Flow Optimizer & Emergency Grid

## System Overview
A comprehensive Smart Traffic Management Platform with AI-powered traffic optimization, parking management, emergency vehicle routing, and real-time monitoring.

## Features

### Admin Dashboard
- Real-time traffic monitoring with AI camera feeds
- Automated signal control based on traffic density
- Inter-signal coordination and synchronization
- Parking violation detection and fine issuance
- Emergency green corridor management
- Traffic analytics and reporting

### Citizen Dashboard
- Online parking booking and allocation
- Real-time parking availability (INR pricing)
- Illegal parking warnings
- Fine payment gateway
- Parking history and receipts

## Tech Stack
- **Frontend**: React + Vite, TailwindCSS, Recharts
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Real-time**: Socket.io
- **AI Models**: YOLOv8 (simulated)
- **Authentication**: JWT
- **Currency**: INR (₹)

## Project Structure
```
├── backend/          # Node.js Express API
├── frontend/         # React Dashboard
└── README.md
```

## Quick Start

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Default Credentials

### Admin
- Email: admin@traffic.gov
- Password: admin123

### Citizen
- Email: citizen@example.com
- Password: citizen123
