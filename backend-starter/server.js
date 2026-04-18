// server.js - Main server file
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const dotenv = require('dotenv');

// Routes
const conversationsRoutes = require('./routes/conversations');
const agentsRoutes = require('./routes/agents');
const knowledgeBaseRoutes = require('./routes/knowledgeBase');
const analyticsRoutes = require('./routes/analytics');
const interveneRoutes = require('./routes/intervene');
const templatesRoutes = require('./routes/templates');

// Mock LLM API
const mockLlmApi = require('./mockLlmApi');

// Middleware
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');

// WebSocket handlers
const socketHandler = require('./websocket/socketHandler');

// Config
dotenv.config();
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const PORT = process.env.PORT || 8080;

// Middleware setup
app.use(cors());
app.use(bodyParser.json());
app.use(requestLogger);

// API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// API routes
app.use('/api/conversations', conversationsRoutes);
app.use('/api/agents', agentsRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/intervene', interveneRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/llm', mockLlmApi);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Error handling
app.use(errorHandler);

// WebSocket connection handling
wss.on('connection', socketHandler);

async function startServer() {
  // Use the MONGODB_URI provided by Docker/Environment, or fallback to standard local MongoDB
  let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/zangoh';

  try {
    console.log('Connecting to MongoDB at:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.warn('Standard MongoDB connection failed... Falling back to In-Memory MongoDB for instant-run capability.');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      MONGODB_URI = mongod.getUri();
      console.log('In-memory MongoDB running at:', MONGODB_URI);
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to In-Memory MongoDB');
    } catch (memErr) {
      console.error('CRITICAL: All MongoDB connection attempts failed:', memErr.message);
      process.exit(1);
    }
  }

  // Seed data
  await seedDatabase();

  // Start the server
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
  });
}

async function seedDatabase() {
  const Conversation = require('./models/conversation');
  const Agent = require('./models/agent');
  const KnowledgeBase = require('./models/knowledgeBase');
  const ResponseTemplate = require('./models/responseTemplate');

  // Clear existing if needed or check count
  const convCount = await Conversation.countDocuments();
  if (convCount > 0) {
    console.log('Database already seeded');
    // We could return here, but for development we want to ensure John Doe etc. exist
  }

  console.log('Ensuring core seed data exists...');

  const conversations = [
    {
      id: "conv001",
      customer: { id: "cust001", name: "John Doe" },
      agent: { id: "agent-cs-1", name: "General Service Agent" },
      status: "active",
      alertLevel: "low",
      startTime: new Date(Date.now() - 30 * 60000),
      metrics: { sentiment: 0.8, responseTime: 5.2, confidenceScore: 0.95 },
      messages: [
        { sender: "customer", text: "Hello, I have a question about my last order.", timestamp: new Date(Date.now() - 30 * 60000) },
        { sender: "agent", text: "Hi John! I can certainly help with that. What's your order number?", timestamp: new Date(Date.now() - 29 * 60000) }
      ],
      tags: ["general"]
    },
    {
      id: "conv002",
      customer: { id: "cust002", name: "Jane Smith" },
      agent: { id: "agent-cs-2", name: "Product Specialist" },
      status: "active",
      alertLevel: "medium",
      startTime: new Date(Date.now() - 15 * 60000),
      metrics: { sentiment: 0.3, responseTime: 12.5, confidenceScore: 0.6 },
      messages: [
        { sender: "customer", text: "I received the wrong item and I am very frustrated.", timestamp: new Date(Date.now() - 15 * 60000) },
        { sender: "agent", text: "I apologize for the error, Elizabeth. Let me check what happened.", timestamp: new Date(Date.now() - 14 * 60000) }
      ],
      tags: ["error", "frustrated"]
    },
    {
      id: "conv003",
      customer: { id: "cust003", name: "Elizabeth Miller" },
      agent: { id: "agent-cs-1", name: "General Service Agent" },
      status: "active",
      alertLevel: "high",
      startTime: new Date(Date.now() - 5 * 60000),
      metrics: { sentiment: 0.6, responseTime: 8.0, confidenceScore: 0.85 },
      messages: [
        { sender: "customer", text: "Is the summer sale still ongoing?", timestamp: new Date(Date.now() - 5 * 60000) }
      ],
      tags: ["inquiry"]
    }
  ];

  // Upsert to ensure they exist even if DB already had some data
  for (const conv of conversations) {
    await Conversation.findOneAndUpdate({ id: conv.id }, conv, { upsert: true });
  }

  // Seed Agents, KnowledgeBases, and Templates if empty
  const agentCount = await Agent.countDocuments();
  if (agentCount === 0) {
    const agents = [
      {
        id: "agent-cs-1", name: "General Service Agent", model: "gpt-3.5-turbo",
        description: "General customer service agent",
        parameters: { temperature: 0.7, max_tokens: 150, top_p: 1.0 },
        capabilities: [
          { id: "order_lookup", name: "Order Lookup", enabled: true },
          { id: "product_info", name: "Product Information", enabled: true }
        ],
        knowledgeBases: [{ id: "kb-cs-general", name: "Customer Service Guidelines", enabled: true }],
        metrics: { conversations: 120, satisfaction: 4.8 }
      },
      {
        id: "agent-cs-2", name: "Product Specialist", model: "gpt-4",
        description: "Specialized product support",
        parameters: { temperature: 0.5, max_tokens: 200, top_p: 0.9 },
        capabilities: [
          { id: "product_info", name: "Product Information", enabled: true },
          { id: "technical_support", name: "Technical Support", enabled: true }
        ],
        knowledgeBases: [{ id: "kb-product-catalog", name: "Product Catalog", enabled: true }],
        metrics: { conversations: 85, satisfaction: 4.9 }
      }
    ];
    await Agent.insertMany(agents);
  }

  const kbCount = await KnowledgeBase.countDocuments();
  if (kbCount === 0) {
    const knowledgeBases = [
      { id: "kb-cs-general", name: "Customer Service Guidelines", description: "General customer service policies", documentCount: 45, lastUpdated: new Date() },
      { id: "kb-product-catalog", name: "Product Catalog", description: "Complete product listings", documentCount: 1243, lastUpdated: new Date() }
    ];
    await KnowledgeBase.insertMany(knowledgeBases);
  }

  const templateCount = await ResponseTemplate.countDocuments();
  if (templateCount === 0) {
    const templates = [
      { id: 'tmpl-greeting', name: 'Welcome Greeting', category: 'greeting', content: 'Hello {{customer_name}}! How can I assist you today?', variables: [{ name: 'customer_name' }], isShared: true },
      { id: 'tmpl-shipping', name: 'Shipping Status', category: 'shipping', content: 'Your order {{order_id}} is currently in transit.', variables: [{ name: 'order_id' }], isShared: true }
    ];
    await ResponseTemplate.insertMany(templates);
  }

  console.log('Database seed/sync complete');
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close(false, () => {
      process.exit(0);
    });
  });
});

startServer();
