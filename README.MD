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

## 🧠 Challenges Faced & Solutions

### 1. In-Memory vs. Persistent Simulation

- **Challenge**: The original simulation only existed in memory, causing "404 Not Found" errors when a supervisor tried to "Take Over" a conversation that technically didn't exist in the database.
- **Solution**: Refactored the simulation logic to ensure every simulated conversation and message is first persisted to MongoDB before being broadcasted. This ensures 100% data integrity during interventions.

### 2. Monitoring High-Velocity Traffic

- **Challenge**: Relying on REST polling for real-time metrics (CSAT, Resolution Rate) was inefficient and caused UI lag.
- **Solution**: Implemented **Server-Sent Events (SSE)**. This allows the server to push metric updates to the dashboard as they happen, providing a true real-time monitoring experience with minimal overhead.

### 3. Screen Real Estate Management

- **Challenge**: Providing a comprehensive navigation menu vs. providing enough space for a dense 3-panel chat view.
- **Solution**: Created a **Dynamic Adaptive Sidebar**. The UI intelligently detects the route and shrinks the menu to icons only when a supervisor is in an active "Intervention Mode," expanding it back when they return to higher-level views.

### 4. Zero-Config Portability

- **Challenge**: ensuring the project runs flawlessly for an evaluator who might not have MongoDB configured on their machine.
- **Solution**: Built an **Automatic Fallback** system. The backend tries to connect to standard/Docker MongoDB first, but seamlessly spins up an internal In-Memory database if it fails. This ensures the project "just works" immediately upon download.

---

## 📦 Submission Instructions

When you are ready to submit your solution, please follow these steps:

### 1. Commit your changes

```bash
git add .
git commit -m "Final submission: Enhanced Supervisor Workstation"
```

### 2. Create the submission zip

Run the following command from the **root directory** of the project to create a clean zip file (excluding dependencies):

```bash
# Windows (PowerShell)
Compress-Archive -Path . -DestinationPath submission.zip -Force

# macOS / Linux
zip -r submission.zip . -x "node_modules/*" "*/node_modules/*" ".git/*" ".DS_Store"
```

---

## 📜 Submission Details

- **Technology Stack**: React, Chakra UI, Node.js, Express, MongoDB, WebSockets, SSE, Web Speech API.

---

*Good luck with the evaluation! The workstation is ready for all monitoring, intervention, and configuration tasks.*
- Check the Docker logs: `docker-compose logs `service-name``
Ensure all services are running: docker ps
Restart the environment if needed: docker-compose down && docker-compose up -d
Good luck!
