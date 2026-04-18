// src/pages/ConversationsList.js
import React from 'react';
import { Box, Heading, Text, VStack, Flex, Avatar, Badge, Table, Thead, Tbody, Tr, Th, Td } from '@chakra-ui/react';
import { useAppData } from '../context/AppDataContext';
import { useNavigate } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';

const statusColors = {
  active: { bg: '#E8F5E9', color: '#4CAF50' },
  waiting: { bg: '#FFF8E1', color: '#FF9800' },
  resolved: { bg: '#E3F2FD', color: '#2196F3' },
  escalated: { bg: '#FCE4EC', color: '#E91E63' },
};

const ConversationsList = () => {
  const { conversations } = useAppData();
  const navigate = useNavigate();

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg" color="text.primary">Conversations</Heading>
        <Badge colorScheme="purple" borderRadius="full" px={3} py={1}>
          {conversations.length} Total
        </Badge>
      </Flex>

      <Box bg="white" borderRadius="xl" overflow="hidden">
        <Table variant="simple">
          <Thead bg="surface.bg">
            <Tr>
              <Th color="text.muted">Customer</Th>
              <Th color="text.muted">Status</Th>
              <Th color="text.muted">Last Message</Th>
              <Th color="text.muted">Time</Th>
            </Tr>
          </Thead>
          <Tbody>
            {conversations.map((conv) => {
              const status = conv.status || 'active';
              const style = statusColors[status] || statusColors.active;
              return (
                <Tr 
                  key={conv.id || conv._id} 
                  cursor="pointer" 
                  _hover={{ bg: 'surface.bg' }}
                  onClick={() => navigate(`/conversation/${conv.id || conv._id}`)}
                >
                  <Td>
                    <Flex align="center" gap={3}>
                      <Avatar size="sm" name={conv.customer?.name} />
                      <Box>
                        <Text fontWeight="600" fontSize="sm">{conv.customer?.name}</Text>
                        <Text fontSize="xs" color="text.muted">#{conv.customer?.id}</Text>
                      </Box>
                    </Flex>
                  </Td>
                  <Td>
                    <Badge bg={style.bg} color={style.color} borderRadius="full" px={3} py={1} fontSize="xs">
                      {status}
                    </Badge>
                  </Td>
                  <Td>
                    <Text fontSize="sm" isTruncated maxW="300px">
                      {conv.messages?.[conv.messages.length - 1]?.text || "No messages yet"}
                    </Text>
                  </Td>
                  <Td>
                    <Flex align="center" gap={1} color="text.muted" fontSize="sm">
                      <FiClock size={12} />
                      <Text>2m ago</Text>
                    </Flex>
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

export default ConversationsList;
