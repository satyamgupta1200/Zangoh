// src/pages/Analysis.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Flex,
  Spinner,
  Badge,
  VStack,
  HStack,
  Progress,
} from '@chakra-ui/react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line,
  Legend,
} from 'recharts';
import { FiTrendingUp, FiTrendingDown, FiActivity, FiUsers, FiMessageCircle } from 'react-icons/fi';
import { getAnalytics } from '../api';
import { useAppData } from '../context/AppDataContext';

const COLORS = ['#6C3CE0', '#4FC3F7', '#69F0AE', '#FFB74D', '#FF5252', '#B388FF', '#FF80AB'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box bg="dark.800" p={3} borderRadius="lg" border="1px solid" borderColor="whiteAlpha.200" boxShadow="lg">
        <Text fontSize="xs" color="gray.400" mb={1}>{label}</Text>
        {payload.map((entry, i) => (
          <Text key={i} fontSize="xs" color={entry.color} fontWeight="600">
            {entry.name}: {entry.value}
          </Text>
        ))}
      </Box>
    );
  }
  return null;
};

const Analysis = () => {
  const { conversations, agents } = useAppData();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAnalytics();
        setAnalytics(data);
      } catch {
        // Generate fallback data
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        setAnalytics({
          daily: days.map(day => ({
            day,
            conversations: Math.floor(30 + Math.random() * 50),
            resolved: Math.floor(20 + Math.random() * 35),
            escalated: Math.floor(2 + Math.random() * 8),
            avgSentiment: +(0.5 + Math.random() * 0.4).toFixed(2),
          })),
          topIssues: [
            { name: 'Shipping Delays', count: 587 },
            { name: 'Order Status', count: 423 },
            { name: 'Payment Issues', count: 312 },
            { name: 'Return Eligibility', count: 412 },
            { name: 'Product Features', count: 542 },
          ],
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <Flex justify="center" align="center" h="60vh">
        <Spinner color="brand.400" size="lg" />
      </Flex>
    );
  }

  // Status distribution pie chart
  const statusData = [
    { name: 'Active', value: conversations.filter(c => c.status === 'active').length, color: '#69F0AE' },
    { name: 'Waiting', value: conversations.filter(c => c.status === 'waiting').length, color: '#FFB74D' },
    { name: 'Resolved', value: conversations.filter(c => c.status === 'resolved').length, color: '#4FC3F7' },
    { name: 'Escalated', value: conversations.filter(c => c.status === 'escalated').length, color: '#FF5252' },
  ].filter(d => d.value > 0);

  // Agent radar data
  const radarData = agents.map(a => ({
    name: a.name?.split(' ')[0] || 'Agent',
    satisfaction: Math.round((a.metrics?.satisfaction || 0) * 100),
    speed: Math.round(Math.max(0, 100 - (a.metrics?.avgResponseTime || 0) * 5)),
    volume: Math.min(100, Math.round(((a.metrics?.conversations || 0) / 30))),
    reliability: Math.round((1 - (a.metrics?.escalationRate || 0)) * 100),
  }));

  const dailyData = analytics?.daily || [];
  const topIssues = analytics?.topIssues || [];

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Heading size="lg" color="white" fontWeight="700">
            Analytics
          </Heading>
          <Text color="gray.500" fontSize="sm">
            Performance insights and trend analysis
          </Text>
        </Box>
      </Flex>

      {/* Summary Cards */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={4} mb={6}>
        {[
          {
            label: 'Total Conversations',
            value: conversations.length,
            icon: FiMessageCircle,
            change: '+12%',
            color: '#6C3CE0',
          },
          {
            label: 'Active Agents',
            value: agents.filter(a => a.status === 'active').length,
            icon: FiUsers,
            change: 'All online',
            color: '#69F0AE',
          },
          {
            label: 'Avg Satisfaction',
            value: agents.length > 0
              ? `${Math.round(agents.reduce((s, a) => s + (a.metrics?.satisfaction || 0), 0) / agents.length * 100)}%`
              : '0%',
            icon: FiTrendingUp,
            change: '+3%',
            color: '#4FC3F7',
          },
          {
            label: 'Escalation Rate',
            value: agents.length > 0
              ? `${Math.round(agents.reduce((s, a) => s + (a.metrics?.escalationRate || 0), 0) / agents.length * 100)}%`
              : '0%',
            icon: FiActivity,
            change: '-2%',
            color: '#FFB74D',
          },
        ].map((card) => (
          <Box
            key={card.label}
            bg="rgba(30, 34, 53, 0.6)"
            borderRadius="xl"
            border="1px solid"
            borderColor="whiteAlpha.100"
            p={4}
          >
            <Flex justify="space-between" align="center">
              <Box>
                <Text fontSize="xs" color="gray.500" fontWeight="600" textTransform="uppercase" mb={1}>
                  {card.label}
                </Text>
                <Text fontSize="xl" fontWeight="800" color="white">
                  {card.value}
                </Text>
                <Text fontSize="xs" color="accent.green" fontWeight="500">{card.change}</Text>
              </Box>
              <Flex
                w="40px"
                h="40px"
                borderRadius="lg"
                bg={`${card.color}15`}
                align="center"
                justify="center"
              >
                <card.icon size={20} color={card.color} />
              </Flex>
            </Flex>
          </Box>
        ))}
      </SimpleGrid>

      {/* Charts Row 1 */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={4} mb={4}>
        {/* Conversation Trends */}
        <Box
          bg="rgba(30, 34, 53, 0.6)"
          borderRadius="xl"
          border="1px solid"
          borderColor="whiteAlpha.100"
          p={5}
        >
          <Text fontWeight="600" color="white" fontSize="sm" mb={4}>
            Conversation Trends
          </Text>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="colorConvA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C3CE0" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6C3CE0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorResA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#69F0AE" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#69F0AE" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#555" fontSize={11} />
              <YAxis stroke="#555" fontSize={11} />
              <RTooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
              <Area type="monotone" dataKey="conversations" name="Total" stroke="#6C3CE0" fillOpacity={1} fill="url(#colorConvA)" strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#69F0AE" fillOpacity={1} fill="url(#colorResA)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Box>

        {/* Status Distribution */}
        <Box
          bg="rgba(30, 34, 53, 0.6)"
          borderRadius="xl"
          border="1px solid"
          borderColor="whiteAlpha.100"
          p={5}
        >
          <Text fontWeight="600" color="white" fontSize="sm" mb={4}>
            Status Distribution
          </Text>
          <Flex align="center" justify="center">
            <ResponsiveContainer width="50%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <VStack align="start" spacing={2}>
              {statusData.map((item) => (
                <Flex key={item.name} align="center" gap={2}>
                  <Box w="10px" h="10px" borderRadius="full" bg={item.color} />
                  <Text fontSize="xs" color="gray.400">
                    {item.name}: {item.value}
                  </Text>
                </Flex>
              ))}
            </VStack>
          </Flex>
        </Box>
      </SimpleGrid>

      {/* Charts Row 2 */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={4} mb={4}>
        {/* Sentiment Over Time */}
        <Box
          bg="rgba(30, 34, 53, 0.6)"
          borderRadius="xl"
          border="1px solid"
          borderColor="whiteAlpha.100"
          p={5}
        >
          <Text fontWeight="600" color="white" fontSize="sm" mb={4}>
            Sentiment Trends
          </Text>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#555" fontSize={11} />
              <YAxis stroke="#555" fontSize={11} domain={[0, 1]} />
              <RTooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="avgSentiment"
                name="Avg Sentiment"
                stroke="#B388FF"
                strokeWidth={2}
                dot={{ fill: '#B388FF', r: 4 }}
                activeDot={{ r: 6, fill: '#B388FF' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>

        {/* Top Issues */}
        <Box
          bg="rgba(30, 34, 53, 0.6)"
          borderRadius="xl"
          border="1px solid"
          borderColor="whiteAlpha.100"
          p={5}
        >
          <Text fontWeight="600" color="white" fontSize="sm" mb={4}>
            Top Issues
          </Text>
          <VStack spacing={3} align="stretch">
            {topIssues.slice(0, 6).map((issue, i) => {
              const maxCount = topIssues[0]?.count || 1;
              const percent = Math.round((issue.count / maxCount) * 100);
              return (
                <Box key={issue.name}>
                  <Flex justify="space-between" mb={1}>
                    <Text fontSize="xs" color="gray.400">{issue.name}</Text>
                    <Text fontSize="xs" color="white" fontWeight="600">{issue.count}</Text>
                  </Flex>
                  <Progress
                    value={percent}
                    size="xs"
                    borderRadius="full"
                    bg="whiteAlpha.100"
                    sx={{
                      '& > div': {
                        background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`,
                      },
                    }}
                  />
                </Box>
              );
            })}
          </VStack>
        </Box>
      </SimpleGrid>

      {/* Agent Comparison */}
      <Box
        bg="rgba(30, 34, 53, 0.6)"
        borderRadius="xl"
        border="1px solid"
        borderColor="whiteAlpha.100"
        p={5}
      >
        <Text fontWeight="600" color="white" fontSize="sm" mb={4}>
          Agent Performance Comparison
        </Text>
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={4}>
          {agents.map((agent, i) => (
            <Box
              key={agent.id || agent._id}
              p={4}
              borderRadius="lg"
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
            >
              <Flex align="center" gap={2} mb={3}>
                <Box w="8px" h="8px" borderRadius="full" bg={COLORS[i % COLORS.length]} />
                <Text fontSize="sm" fontWeight="600" color="white">{agent.name}</Text>
              </Flex>
              <SimpleGrid columns={2} spacing={2}>
                <Box>
                  <Text fontSize="xs" color="gray.600">Satisfaction</Text>
                  <Text fontSize="md" fontWeight="700" color="accent.green">
                    {Math.round((agent.metrics?.satisfaction || 0) * 100)}%
                  </Text>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.600">Escalation</Text>
                  <Text fontSize="md" fontWeight="700" color="accent.orange">
                    {Math.round((agent.metrics?.escalationRate || 0) * 100)}%
                  </Text>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.600">Avg Response</Text>
                  <Text fontSize="md" fontWeight="700" color="accent.blue">
                    {agent.metrics?.avgResponseTime || 0}s
                  </Text>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.600">Conversations</Text>
                  <Text fontSize="md" fontWeight="700" color="brand.300">
                    {agent.metrics?.conversations?.toLocaleString() || 0}
                  </Text>
                </Box>
              </SimpleGrid>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    </Box>
  );
};

export default Analysis;
