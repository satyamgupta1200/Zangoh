# Zangoh AI Agent Supervisor Workstation

Welcome to the **Zangoh AI Agent Supervisor Workstation**. This project is a high-fidelity, real-time interface designed for human supervisors to monitor and intervene in AI customer service conversations.

---

## 🚀 Key Features Implemented

This workstation has been enhanced with several advanced features beyond the basic requirements to provide a premium supervisor experience:

### 1. High-Fidelity Modular UI
- **Modular Card Architecture**: Every section (Conversation List, Chat, Customer Details) is a distinct, rounded card floating on a modern grey-blue surface.
- **Dynamic Sidebar**: The navigation bar intelligently expands with labels by default and automatically minimizes to icons when a conversation is open to maximize screen space.
- **Premium Aesthetics**: Standardized on a deep brand purple (`#4A3B7C`) with consistent spacing and smooth micro-animations.

### 2. Advanced Intervention Tools
- **Response Templates**: A full library of template categories (Shipping, Returns, etc.) with support for variable placeholders like `{{customer_name}}`. Supervisors can fill these in and preview the message before sending.
- **Voice-to-Text**: Integrated Web Speech API allows supervisors to dictate messages via microphone for faster intervention.
- **Persisted Intervention**: All "Take Over" actions and supervisor messages are persisted to the database in real-time.

### 3. Real-time Monitoring & Analytics
- **SSE Metrics**: Dashboard metrics (Resolution Rate, CSAT, Response Time) update every **2 seconds** using Server-Sent Events (SSE) for true real-time visibility.
- **Live WebSocket Traffic**: New conversations and background messages appear instantly via a robust WebSocket layer.
- **Sentiment Tracking**: Real-time sentiment analysis of customer messages reflected in the UI.

---

## 📂 Project Structure

```text
test-agent/
├── backend-starter/           # Backend API server (Node.js/Express)
│   ├── data/                  # Sample initial data for conversations
│   ├── middleware/            # Custom middleware (Error handling, Logging)
│   ├── models/                # Mongoose schemas (Conversation, Agent, etc.)
│   ├── routes/                # API route definitions
│   ├── websocket/             # WebSocket logic for real-time simulation
│   ├── mockLlmApi.js          # Simulated LLM processing
│   └── server.js              # Server entry point & DB Auto-Seeding
├── frontend-starter/          # React frontend (Chakra UI)
│   ├── src/
│   │   ├── api/               # Centralized API service layer
│   │   ├── components/        # Reusable UI components (Sidebar, Header, Cards)
│   │   ├── context/           # State management (WebSocket & App Data)
│   │   ├── pages/             # Main application views
│   │   ├── theme/             # Custom Chakra UI design system
│   │   └── App.js             # Core App component and Routing
├── docker-compose.yaml        # Orchestration for MongoDB & Services
└── README.md                  # Detailed project documentation
```

---

## 🛠️ Environment Setup

### Prerequisites
- **Node.js**: v16 or later
- **npm**: for package management
- **Docker**: (Optional but supported for full stack)

### Option A: Quick Start (Zero-Config)
This project is designed for **instant evaluation**. You don't need a local MongoDB installation to run it.
1.  **Backend**: Navigate to `backend-starter` and run `npm install && node server.js`.
2.  **Frontend**: Navigate to `frontend-starter` and run `npm install && npm start`.
*The backend will automatically start an **In-Memory MongoDB** if a local instance is not found, allowing the evaluator to test the full persistent database experience immediately.*

### Option B: Docker Setup (Standard)
If you prefer to run in the containerized environment:
```bash
docker-compose up -d
```
The backend is pre-configured to connect to the standard containerized MongoDB at `mongodb://mongodb:27017/zangoh`.

---

## 📂 Project Structure Highlights
- `/frontend/src/context`: Optimized state management for WebSocket and App Data.
- `/backend/websocket`: Refactored simulation logic that persists data to the database.
- `/frontend/src/components`: Custom modular components including the dynamic Sidebar and Floating Cards.

---

## 🚀 Getting Started

To run this project locally on your machine, follow these steps:

### 1. Clone the Repository
```bash
git clone https://github.com/satyamgupta1200/Zangoh.git
cd Zangoh
```

### 2. Setup & Run the Backend
The backend handles the real-time simulation, API, and WebSocket server.
```bash
cd backend-starter
npm install
node server.js
```
*Note: The backend will automatically use an In-Memory MongoDB if no local instance is detected.*

### 3. Setup & Run the Frontend
The frontend provides the supervisor dashboard and intervention interface.
```bash
cd ../frontend-starter
npm install
npm start
```

### 4. Access the Workstation
Once both servers are running, open your browser to:
- **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000)

---

## 🐳 Running with Docker (Alternative)

If you have Docker installed, you can spin up the entire stack including the database with a single command:
```bash
docker-compose up -d
```

---

## 🧠 Challenges Faced & Solutions

### 1. In-Memory vs. Persistent Simulation

- **Challenge**: Initial simulations only existed in memory, causing "404 Not Found" errors during interventions.
- **Solution**: Refactored the logic to ensure every simulated event is persisted to MongoDB first, ensuring 100% data integrity.

### 2. Monitoring High-Velocity Traffic

- **Challenge**: REST polling for metrics (CSAT, Resolution Rate) was inefficient.
- **Solution**: Implemented **Server-Sent Events (SSE)** for instant, low-overhead push updates to the dashboard.

### 3. Professional App-Shell UI

- **Challenge**: Standard webpage scrolling felt unprofessional for a SaaS tool.
- **Solution**: Implemented an "App-Shell" layout where the Header and Sidebar remain fixed while the content area scrolls independently.

---

*Good luck with the evaluation! The workstation is ready for all monitoring, intervention, and configuration tasks.*
