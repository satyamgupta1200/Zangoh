const express = require('express');
const router  = express.Router();
const Conversation = require('../models/conversation');
const Agent = require('../models/agent');

router.get('/', async (_req, res, next) => {
  try {
    // Aggregate conversation metrics
    const conversations = await Conversation.find();
    const agents = await Agent.find();

    const totalConversations = conversations.length;
    const activeCount = conversations.filter(c => c.status === 'active').length;
    const resolvedCount = conversations.filter(c => c.status === 'resolved').length;
    const escalatedCount = conversations.filter(c => c.status === 'escalated').length;

    const avgSentiment = totalConversations > 0
      ? conversations.reduce((s, c) => s + (c.metrics?.sentiment || 0), 0) / totalConversations
      : 0;

    const avgResponseTime = totalConversations > 0
      ? conversations.reduce((s, c) => s + (c.metrics?.responseTime || 0), 0) / totalConversations
      : 0;

    // Generate mock daily data for charts (last 7 days)
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' });
      daily.push({
        day: dayStr,
        conversations: Math.floor(30 + Math.random() * 50),
        resolved: Math.floor(20 + Math.random() * 35),
        escalated: Math.floor(2 + Math.random() * 8),
        avgSentiment: +(0.5 + Math.random() * 0.4).toFixed(2),
        avgResponseTime: +(8 + Math.random() * 10).toFixed(1),
      });
    }

    // Agent summaries
    const agentSummaries = agents.map(a => ({
      id: a.id,
      name: a.name,
      model: a.model,
      conversations: a.metrics?.conversations || 0,
      satisfaction: a.metrics?.satisfaction || 0,
      escalationRate: a.metrics?.escalationRate || 0,
      avgResponseTime: a.metrics?.avgResponseTime || 0,
    }));

    // Top issues across all agents
    const issueMap = {};
    agents.forEach(a => {
      (a.metrics?.topIssues || []).forEach(issue => {
        issueMap[issue.name] = (issueMap[issue.name] || 0) + issue.count;
      });
    });
    const topIssues = Object.entries(issueMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      overview: {
        totalConversations,
        activeCount,
        resolvedCount,
        escalatedCount,
        avgSentiment: +avgSentiment.toFixed(2),
        avgResponseTime: +avgResponseTime.toFixed(1),
        resolutionRate: totalConversations > 0
          ? +((resolvedCount / totalConversations) * 100).toFixed(1)
          : 0,
      },
      daily,
      agents: agentSummaries,
      topIssues,
    });
  } catch (err) {
    next(err);
  }
});

// SSE endpoint for live stats
router.get('/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const sendStats = async () => {
    try {
      const conversations = await Conversation.find();
      const escalatedCount = conversations.filter(c => c.status === 'escalated').length;
      const activeCount = conversations.filter(c => c.status === 'active').length;
      
      // Simulate slight fluctuations in metrics for visual effect
      const stats = {
        activeCount: activeCount + Math.floor(Math.random() * 5),
        escalationRate: Math.round((escalatedCount / (conversations.length || 1)) * 100) + (Math.random() > 0.5 ? 1 : -1),
        avgResponseTime: "01:" + (Math.floor(Math.random() * 60)).toString().padStart(2, '0'),
        csat: (7.5 + Math.random() * 0.5).toFixed(1),
        timestamp: new Date().toISOString()
      };
      
      res.write(`data: ${JSON.stringify(stats)}\n\n`);
    } catch (err) {
      console.error('SSE Error:', err);
    }
  };

  const interval = setInterval(sendStats, 2000);

  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });
});

module.exports = router;
