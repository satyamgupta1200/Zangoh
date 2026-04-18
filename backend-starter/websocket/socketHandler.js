// websocket/socketHandler.js
// WebSocket handler for real-time updates

const Conversation = require('../models/conversation');

/**
 * Handles WebSocket connections
 * @param {WebSocket} ws - WebSocket connection
 * @param {http.IncomingMessage} req - HTTP request
 */
module.exports = (ws, req) => {
  console.log('WebSocket client connected');

  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to Agent Supervisor WebSocket server',
    timestamp: new Date()
  }));

  const pingInterval = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'ping', timestamp: new Date() }));
    }
  }, 30000);

  startConversationSimulation(ws);

  ws.on('message', (message) => {
    try {
      const parsedMessage = JSON.parse(message);

      switch (parsedMessage.type) {
        case 'subscribe':
          handleSubscription(ws, parsedMessage);
          break;
        case 'pong':
          break;
        default:
          console.log('Received message:', parsedMessage);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
    clearInterval(pingInterval);
  });
};

function handleSubscription(ws, message) {
  const { channel } = message;

  ws.send(JSON.stringify({
    type: 'subscription_confirmation',
    channel,
    message: `Subscribed to ${channel}`,
    timestamp: new Date()
  }));
}

async function startConversationSimulation(ws) {
  // Get initial state from DB
  let convos = await Conversation.find().limit(20);

  // Initial push of existing conversations
  setTimeout(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({
        type: 'conversations_update',
        data: convos,
        timestamp: new Date()
      }));
    }
  }, 1000);

  // Simulation: Add messages to existing conversations
  setInterval(async () => {
    if (ws.readyState !== ws.OPEN) return;

    // Refresh convos list occasionally
    if (Math.random() > 0.8) {
      convos = await Conversation.find().limit(20);
    }

    if (convos.length === 0) return;

    const conversation = convos[Math.floor(Math.random() * convos.length)];
    const newMessage = {
      sender: Math.random() > 0.5 ? 'customer' : 'agent',
      text: getRandomMessage(),
      timestamp: new Date()
    };

    try {
      // PERSIST: Save simulated message to DB
      await Conversation.findOneAndUpdate(
        { id: conversation.id },
        { $push: { messages: newMessage } }
      );

      // BROADCAST: Send update via WebSocket
      ws.send(JSON.stringify({
        type: 'message_update',
        conversationId: conversation.id,
        message: newMessage,
        timestamp: new Date()
      }));

      // SIMULATE: Fluctuating metrics
      if (Math.random() > 0.7) {
        const metricsUpdate = {
          sentiment: Math.max(0.1, Math.min(1.0, (conversation.metrics?.sentiment || 0.5) - 0.1 + Math.random() * 0.2)),
          responseTime: Math.max(1, (conversation.metrics?.responseTime || 10) - 1 + Math.random() * 2),
          confidenceScore: Math.max(0.2, Math.min(1.0, (conversation.metrics?.confidenceScore || 0.8) - 0.05 + Math.random() * 0.1))
        };

        await Conversation.findOneAndUpdate({ id: conversation.id }, { metrics: metricsUpdate });

        ws.send(JSON.stringify({
          type: 'metrics_update',
          conversationId: conversation.id,
          metrics: metricsUpdate,
          timestamp: new Date()
        }));
      }
    } catch (err) {
      console.error('SIMULATION ERROR (Message):', err.message);
    }
  }, 5000);

  // Simulation: Create new conversations
  setInterval(async () => {
    if (ws.readyState !== ws.OPEN || Math.random() <= 0.8) return;

    const newConversationData = {
      id: `conv-${Date.now()}`,
      customer: {
        id: `cust-${1000 + Math.floor(Math.random() * 9000)}`,
        name: getRandomName()
      },
      agent: {
        id: `agent-cs-${1 + Math.floor(Math.random() * 3)}`,
        name: 'Customer Service Agent'
      },
      status: 'active',
      alertLevel: Math.random() > 0.7 ? 'high' : 'low',
      startTime: new Date(),
      metrics: {
        sentiment: 0.7 + Math.random() * 0.3,
        responseTime: 5 + Math.random() * 5,
        confidenceScore: 0.8 + Math.random() * 0.2
      },
      messages: [
        { sender: 'customer', text: 'Hi, I need help with my order.', timestamp: new Date() }
      ]
    };

    try {
      // PERSIST: Save new simulated conversation to DB
      const createdConv = await Conversation.create(newConversationData);
      convos.push(createdConv);

      // BROADCAST: Notify clients
      ws.send(JSON.stringify({
        type: 'new_conversation',
        data: createdConv,
        timestamp: new Date()
      }));
    } catch (err) {
      console.error('SIMULATION ERROR (New Conv):', err.message);
    }
  }, 15000);
}

function getRandomMessage() {
  const customerMessages = [
    "Can you tell me more about my order status?",
    "I'm still waiting for a response about my return.",
    "Thank you for your help!",
    "This isn't what I was expecting.",
    "How long will the shipping take?",
    "I need to change my delivery address.",
    "Is there a way to expedite this process?"
  ];

  const agentMessages = [
    "I'm checking your order status now.",
    "Let me look into that for you.",
    "Is there anything else I can help you with?",
    "I've updated your information in our system.",
    "Your order will arrive in 2-3 business days.",
    "I apologize for the inconvenience.",
    "Thank you for your patience."
  ];

  return Math.random() > 0.5
    ? customerMessages[Math.floor(Math.random() * customerMessages.length)]
    : agentMessages[Math.floor(Math.random() * agentMessages.length)];
}

function getRandomName() {
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor'];
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}
