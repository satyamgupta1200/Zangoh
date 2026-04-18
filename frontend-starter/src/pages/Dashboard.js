// src/pages/Dashboard.js — R3 Figma exact match
import React, { useState, useEffect } from 'react';
import {
  Box, Flex, Text, Heading, Avatar, Badge, HStack, IconButton,
  Table, Thead, Tbody, Tr, Th, Td, Tabs, TabList, Tab, Stack, SimpleGrid,
} from '@chakra-ui/react';
import { FiFilter, FiExternalLink, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { useAppData } from '../context/AppDataContext';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../utils/dateUtils';

// CSAT bar chart data
const csatData = [
  { name: 'Mon', value: 4.2 },
  { name: 'Tue', value: 5.8 },
  { name: 'Wed', value: 7.1 },
  { name: 'Thu', value: 6.5 },
  { name: 'Fri', value: 7.6 },
  { name: 'Sat', value: 7.9 },
];

const statusColors = {
  active: { bg: '#E8F5E9', color: '#4CAF50' },
  waiting: { bg: '#FFF8E1', color: '#FF9800' },
  resolved: { bg: '#E3F2FD', color: '#2196F3' },
  escalated: { bg: '#FCE4EC', color: '#E91E63' },
};

const Dashboard = () => {
  const { conversations, agents, loading } = useAppData();
  const navigate = useNavigate();
  const [tabIndex, setTabIndex] = useState(0);
  const [liveStats, setLiveStats] = useState({
    activeCount: 0,
    escalationRate: 0,
    avgResponseTime: "01:24",
    csat: "7.9"
  });

  // SSE for real-time updates
  useEffect(() => {
    const eventSource = new EventSource('http://localhost:8080/api/analytics/stream');
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLiveStats(data);
    };
    eventSource.onerror = (err) => {
      console.error("EventSource failed:", err);
      eventSource.close();
    };
    return () => eventSource.close();
  }, []);

  const activeConversations = liveStats.activeCount || conversations.filter(c => c.status === 'active').length;
  const escalatedConversations = conversations.filter(c => c.status === 'escalated').length;
  const escalationRate = liveStats.escalationRate || (conversations.length > 0
    ? Math.round((escalatedConversations / conversations.length) * 100)
    : 0);

  const filteredConversations = tabIndex === 1
    ? conversations.filter(c => c.alertLevel === 'high' || c.status === 'escalated')
    : conversations;

  return (
    <Box>
      {/* Top Metrics Row - Responsive Stack */}
      <Stack direction={{ base: 'column', lg: 'row' }} spacing={4} mb={6}>
        {/* CSAT Card */}
        <Box
          flex="1"
          bg="white"
          borderRadius="xl"
          border="1px solid"
          borderColor="surface.border"
          p={5}
        >
          <Text fontSize="md" fontWeight="600" color="text.primary" mb={1}>
            Customer Satisfaction
          </Text>
          <Text fontSize="sm" color="text.secondary" mb={3}>
            Score (CSAT)
          </Text>
          <Box position="relative">
            <Text
              position="absolute"
              right="0"
              top="-4px"
              fontSize="xs"
              color="text.muted"
            >
              Today
            </Text>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={csatData} barCategoryGap="25%">
                <XAxis hide />
                <YAxis hide domain={[0, 10]} />
                <Tooltip 
                  cursor={{ fill: '#F3F0FF', radius: 6 }} 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                  itemStyle={{ color: '#4A3B7C' }}
                  labelStyle={{ display: 'none' }}
                />
                <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                  {csatData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === csatData.length - 1 ? '#4A3B7C' : '#D5CFE8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <Flex justify="flex-end" mt={-2}>
              <Badge
                bg="brand.500"
                color="white"
                borderRadius="md"
                px={2}
                py={0.5}
                fontSize="xs"
                fontWeight="600"
              >
                {liveStats.csat}
              </Badge>
            </Flex>
          </Box>
        </Box>

        {/* Avg Response Time */}
        <Box
          flex="1"
          bg="white"
          borderRadius="xl"
          border="1px solid"
          borderColor="surface.border"
          p={5}
          display="flex"
          flexDirection="column"
          justifyContent="space-between"
          minH="180px"
        >
          <Text fontSize="md" fontWeight="600" color="text.primary">
            Avg. Response Time
          </Text>
          <Flex align="flex-end" justify="space-between" mt="auto">
            <Text fontSize={{ base: '4xl', md: '5xl' }} fontWeight="700" color="text.primary" lineHeight="1">
              {liveStats.avgResponseTime}
            </Text>
            <Flex
              w="32px"
              h="32px"
              borderRadius="full"
              border="2px solid"
              borderColor="status.escalated"
              align="center"
              justify="center"
            >
              <FiArrowDown color="#E91E63" size={14} />
            </Flex>
          </Flex>
        </Box>

        {/* Right column: Active Conversations + Escalation Rate - Responsive SimpleGrid */}
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 1 }} spacing={4} w={{ base: '100%', lg: '280px' }}>
          {/* Active Conversations */}
          <Box
            bg="white"
            borderRadius="xl"
            border="1px solid"
            borderColor="surface.border"
            p={5}
          >
            <Text fontSize="md" fontWeight="600" color="text.primary" mb={2}>
              Active Conversations
            </Text>
            <Flex align="center" justify="space-between">
              <Text fontSize="4xl" fontWeight="700" color="text.primary">
                {activeConversations}
              </Text>
              <Flex
                w="32px"
                h="32px"
                borderRadius="full"
                border="2px solid"
                borderColor="status.active"
                align="center"
                justify="center"
              >
                <FiArrowUp color="#4CAF50" size={14} />
              </Flex>
            </Flex>
          </Box>

          {/* Escalation Rate */}
          <Box
            bg="white"
            borderRadius="xl"
            border="1px solid"
            borderColor="surface.border"
            p={5}
          >
            <Text fontSize="md" fontWeight="600" color="text.primary" mb={2}>
              Escalation Rate
            </Text>
            <Flex align="center" justify="space-between">
              <Text fontSize="4xl" fontWeight="700" color="text.primary">
                {escalationRate}%
              </Text>
              <Flex
                w="32px"
                h="32px"
                borderRadius="full"
                border="2px solid"
                borderColor="status.escalated"
                align="center"
                justify="center"
              >
                <FiArrowDown color="#E91E63" size={14} />
              </Flex>
            </Flex>
          </Box>
        </SimpleGrid>
      </Stack>

      {/* Tabs + Filter - Stack for mobile */}
      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'stretch', md: 'center' }} mb={4} gap={4}>
        <HStack spacing={2} overflowX="auto" pb={{ base: 2, md: 0 }}>
          {['All Conversations', 'Needs Attention', 'Agent Performance'].map((label, i) => (
            <Box
              key={label}
              as="button"
              px={4}
              py={2}
              borderRadius="full"
              fontSize="sm"
              fontWeight="500"
              bg={tabIndex === i ? 'brand.500' : 'white'}
              color={tabIndex === i ? 'white' : 'text.secondary'}
              border="1px solid"
              borderColor={tabIndex === i ? 'brand.500' : 'surface.border'}
              onClick={() => setTabIndex(i)}
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ borderColor: 'brand.300' }}
              display="flex"
              alignItems="center"
              gap={2}
              whiteSpace="nowrap"
            >
              {i === 1 && (
                <Box w="6px" h="6px" borderRadius="full" bg={tabIndex === 1 ? 'white' : '#E91E63'} />
              )}
              {label}
            </Box>
          ))}
        </HStack>
        <HStack spacing={2} justify={{ base: 'flex-end', md: 'flex-start' }}>
          <IconButton
            icon={<FiFilter size={16} />}
            variant="ghost"
            borderRadius="lg"
            border="1px solid"
            borderColor="surface.border"
            size="sm"
            aria-label="Filter"
          />
          <IconButton
            icon={<FiExternalLink size={16} />}
            variant="ghost"
            borderRadius="lg"
            border="1px solid"
            borderColor="surface.border"
            size="sm"
            aria-label="Export"
          />
        </HStack>
      </Flex>

      {/* Conversation Table */}
      <Box overflowX="auto">
        <Table variant="simple" size="md">
          <Thead>
            <Tr>
              <Th color="text.muted" fontSize="xs" fontWeight="500" textTransform="none" borderColor="surface.divider">
                Name
              </Th>
              <Th color="text.muted" fontSize="xs" fontWeight="500" textTransform="none" borderColor="surface.divider">
                Message
              </Th>
              <Th color="text.muted" fontSize="xs" fontWeight="500" textTransform="none" borderColor="surface.divider">
                Status
              </Th>
              <Th color="text.muted" fontSize="xs" fontWeight="500" textTransform="none" borderColor="surface.divider">
                Time
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredConversations.map((conv) => {
              const status = conv.status || 'active';
              const statusStyle = statusColors[status] || statusColors.active;
              const lastMsg = conv.messages?.[conv.messages.length - 1];
              return (
                <Tr
                  key={conv.id || conv._id}
                  cursor="pointer"
                  _hover={{ bg: 'surface.bg' }}
                  onClick={() => navigate(`/conversation/${conv.id || conv._id}`)}
                  transition="background 0.15s"
                >
                  <Td borderColor="surface.divider" py={4}>
                    <Flex align="center" gap={3}>
                      <Avatar
                        size="sm"
                        name={conv.customer?.name}
                        bg="brand.100"
                        color="brand.600"
                      />
                      <Text fontSize="sm" fontWeight="500" color="text.primary">
                        {conv.customer?.name}
                      </Text>
                    </Flex>
                  </Td>
                  <Td borderColor="surface.divider" py={4}>
                    <Text fontSize="sm" color="text.secondary" noOfLines={1} maxW="300px">
                      {lastMsg?.text || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit....'}
                    </Text>
                  </Td>
                  <Td borderColor="surface.divider" py={4}>
                    <Badge
                      bg={statusStyle.bg}
                      color={statusStyle.color}
                      borderRadius="full"
                      px={3}
                      py={1}
                      fontSize="xs"
                      fontWeight="500"
                      textTransform="capitalize"
                    >
                      {status}
                    </Badge>
                  </Td>
                  <Td borderColor="surface.divider" py={4}>
                    <Text fontSize="sm" color="text.secondary">
                      {conv.startTime
                        ? new Date(conv.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
                        : '11:02 AM'}
                    </Text>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </Box>
    </Box>
  );
};

export default Dashboard;