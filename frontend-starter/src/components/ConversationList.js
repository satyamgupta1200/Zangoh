// src/components/ConversationList.js
import React, { useState, useMemo } from 'react';
import {
  Box,
  Flex,
  Text,
  Badge,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Stack,
  Button,
  HStack,
  Progress,
} from '@chakra-ui/react';
import { FiSearch, FiAlertTriangle, FiMessageSquare, FiClock, FiEye, FiZap } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../utils/dateUtils';

const statusColors = {
  active: { bg: 'rgba(105,240,174,0.15)', color: '#69F0AE', border: 'rgba(105,240,174,0.3)' },
  waiting: { bg: 'rgba(255,183,77,0.15)', color: '#FFB74D', border: 'rgba(255,183,77,0.3)' },
  resolved: { bg: 'rgba(79,195,247,0.15)', color: '#4FC3F7', border: 'rgba(79,195,247,0.3)' },
  escalated: { bg: 'rgba(255,82,82,0.15)', color: '#FF5252', border: 'rgba(255,82,82,0.3)' },
};

const alertIcons = {
  high: { color: '#FF5252', label: 'High Alert' },
  medium: { color: '#FFB74D', label: 'Medium Alert' },
  low: { color: '#69F0AE', label: 'Low' },
};

const ConversationList = ({ conversations, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [alertFilter, setAlertFilter] = useState('all');

  const navigate = useNavigate();

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      const matchesSearch =
        searchTerm === '' ||
        conv.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (conv.tags && conv.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())));

      const matchesStatus = statusFilter === 'all' || conv.status === statusFilter;
      const matchesAlert = alertFilter === 'all' || conv.alertLevel === alertFilter;

      return matchesSearch && matchesStatus && matchesAlert;
    });
  }, [conversations, searchTerm, statusFilter, alertFilter]);

  const handleConversationClick = (id) => {
    navigate(`/conversation/${id}`);
  };

  if (loading) {
    return (
      <Box p={8} textAlign="center">
        <Text color="gray.500">Loading conversations...</Text>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={4} color="accent.red">
        Error loading conversations: {error}
      </Box>
    );
  }

  return (
    <Box
      bg="rgba(30, 34, 53, 0.6)"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.100"
      overflow="hidden"
    >
      {/* Filters */}
      <Box p={4} borderBottom="1px" borderColor="whiteAlpha.100">
        <Stack spacing={3}>
          <InputGroup size="sm">
            <InputLeftElement pointerEvents="none">
              <Icon as={FiSearch} color="gray.600" />
            </InputLeftElement>
            <Input
              placeholder="Search by customer name or tag"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="lg"
              _focus={{ borderColor: 'brand.400' }}
            />
          </InputGroup>

          <Flex gap={3}>
            <Select
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="lg"
            >
              <option value="all" style={{ background: '#1E2235' }}>All Statuses</option>
              <option value="active" style={{ background: '#1E2235' }}>Active</option>
              <option value="waiting" style={{ background: '#1E2235' }}>Waiting</option>
              <option value="resolved" style={{ background: '#1E2235' }}>Resolved</option>
              <option value="escalated" style={{ background: '#1E2235' }}>Escalated</option>
            </Select>

            <Select
              size="sm"
              value={alertFilter}
              onChange={(e) => setAlertFilter(e.target.value)}
              bg="whiteAlpha.50"
              border="1px solid"
              borderColor="whiteAlpha.100"
              borderRadius="lg"
            >
              <option value="all" style={{ background: '#1E2235' }}>All Alert Levels</option>
              <option value="low" style={{ background: '#1E2235' }}>Low</option>
              <option value="medium" style={{ background: '#1E2235' }}>Medium</option>
              <option value="high" style={{ background: '#1E2235' }}>High</option>
            </Select>
          </Flex>
        </Stack>
      </Box>

      {/* List */}
      <Box maxH="600px" overflowY="auto">
        {filteredConversations.length === 0 ? (
          <Box p={8} textAlign="center" color="gray.600">
            No conversations match your filters
          </Box>
        ) : (
          filteredConversations.map((conversation) => {
            const status = statusColors[conversation.status] || statusColors.active;
            const alert = alertIcons[conversation.alertLevel] || alertIcons.low;
            const sentiment = conversation.metrics?.sentiment || 0;
            const sentimentPercent = Math.round(sentiment * 100);

            return (
              <Box
                key={conversation.id || conversation._id}
                p={4}
                borderBottom="1px"
                borderColor="whiteAlpha.50"
                cursor="pointer"
                transition="all 0.2s ease"
                _hover={{
                  bg: 'whiteAlpha.50',
                }}
                onClick={() => handleConversationClick(conversation.id || conversation._id)}
              >
                <Flex justify="space-between" align="center" mb={2}>
                  <Flex align="center" gap={3}>
                    <Text fontWeight="600" color="white" fontSize="sm">
                      {conversation.customer?.name || 'Unknown'}
                    </Text>
                    <Badge
                      px={2}
                      py={0.5}
                      borderRadius="full"
                      fontSize="xs"
                      bg={status.bg}
                      color={status.color}
                      border="1px solid"
                      borderColor={status.border}
                    >
                      {conversation.status}
                    </Badge>
                  </Flex>
                  <HStack spacing={2}>
                    {conversation.alertLevel !== 'low' && (
                      <Flex align="center" gap={1}>
                        <Icon as={FiAlertTriangle} color={alert.color} boxSize={3.5} />
                        <Text fontSize="xs" color={alert.color} fontWeight="600">
                          {alert.label}
                        </Text>
                      </Flex>
                    )}
                  </HStack>
                </Flex>

                <Flex align="center" fontSize="xs" color="gray.500" mb={2} gap={4}>
                  <Flex align="center" gap={1}>
                    <Icon as={FiMessageSquare} boxSize={3} />
                    <Text>{conversation.messages?.length || 0} msgs</Text>
                  </Flex>
                  <Flex align="center" gap={1}>
                    <Icon as={FiClock} boxSize={3} />
                    <Text>{timeAgo(new Date(conversation.startTime))}</Text>
                  </Flex>
                  <Flex align="center" gap={1}>
                    <Icon as={FiZap} boxSize={3} />
                    <Text>{conversation.agent?.name || 'Unassigned'}</Text>
                  </Flex>
                </Flex>

                {/* Sentiment Bar */}
                <Flex align="center" gap={2} mb={2}>
                  <Text fontSize="xs" color="gray.600" minW="60px">
                    Sentiment
                  </Text>
                  <Progress
                    value={sentimentPercent}
                    size="xs"
                    flex="1"
                    borderRadius="full"
                    bg="whiteAlpha.100"
                    sx={{
                      '& > div': {
                        background:
                          sentimentPercent > 60
                            ? 'linear-gradient(90deg, #69F0AE, #4FC3F7)'
                            : sentimentPercent > 30
                            ? 'linear-gradient(90deg, #FFB74D, #FF8A65)'
                            : 'linear-gradient(90deg, #FF5252, #FF80AB)',
                      },
                    }}
                  />
                  <Text fontSize="xs" color="gray.500" minW="30px" textAlign="right">
                    {sentimentPercent}%
                  </Text>
                </Flex>

                {/* Tags */}
                {conversation.tags && conversation.tags.length > 0 && (
                  <Flex flexWrap="wrap" gap={1}>
                    {conversation.tags.slice(0, 4).map((tag) => (
                      <Badge
                        key={tag}
                        fontSize="xs"
                        px={2}
                        py={0.5}
                        borderRadius="full"
                        bg="whiteAlpha.100"
                        color="gray.400"
                        fontWeight="500"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {conversation.tags.length > 4 && (
                      <Badge
                        fontSize="xs"
                        px={2}
                        py={0.5}
                        borderRadius="full"
                        bg="whiteAlpha.50"
                        color="gray.600"
                      >
                        +{conversation.tags.length - 4}
                      </Badge>
                    )}
                  </Flex>
                )}
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
};

export default ConversationList;