// src/components/MetricsCard.js
import React from 'react';
import { Box, Flex, Text, Icon } from '@chakra-ui/react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const gradients = {
  blue: 'linear(to-br, rgba(79,195,247,0.15), rgba(79,195,247,0.05))',
  purple: 'linear(to-br, rgba(179,136,255,0.15), rgba(179,136,255,0.05))',
  green: 'linear(to-br, rgba(105,240,174,0.15), rgba(105,240,174,0.05))',
  orange: 'linear(to-br, rgba(255,183,77,0.15), rgba(255,183,77,0.05))',
  red: 'linear(to-br, rgba(255,82,82,0.15), rgba(255,82,82,0.05))',
};

const accentColors = {
  blue: '#4FC3F7',
  purple: '#B388FF',
  green: '#69F0AE',
  orange: '#FFB74D',
  red: '#FF5252',
};

const MetricsCard = ({ title, value, icon, change, changeType, color = 'blue' }) => {
  const accent = accentColors[color] || accentColors.blue;
  const gradient = gradients[color] || gradients.blue;

  return (
    <Box
      bgGradient={gradient}
      borderRadius="xl"
      p={5}
      border="1px solid"
      borderColor={`${accent}22`}
      transition="all 0.3s ease"
      _hover={{
        transform: 'translateY(-2px)',
        boxShadow: `0 8px 30px ${accent}15`,
        borderColor: `${accent}44`,
      }}
      position="relative"
      overflow="hidden"
    >
      {/* Decorative glow */}
      <Box
        position="absolute"
        top="-20px"
        right="-20px"
        w="80px"
        h="80px"
        borderRadius="full"
        bg={accent}
        opacity={0.06}
        filter="blur(20px)"
      />

      <Flex justify="space-between" align="flex-start">
        <Box>
          <Text fontSize="xs" color="gray.500" fontWeight="600" textTransform="uppercase" letterSpacing="wider" mb={1}>
            {title}
          </Text>
          <Text fontSize="2xl" fontWeight="800" color="white" lineHeight="short">
            {value}
          </Text>
          {change && (
            <Flex align="center" mt={1}>
              <Icon
                as={changeType === 'increase' ? FiTrendingUp : FiTrendingDown}
                color={changeType === 'increase' ? 'accent.green' : 'accent.red'}
                boxSize={3}
                mr={1}
              />
              <Text
                fontSize="xs"
                fontWeight="600"
                color={changeType === 'increase' ? 'accent.green' : 'accent.red'}
              >
                {change}
              </Text>
              <Text fontSize="xs" color="gray.600" ml={1}>
                vs last week
              </Text>
            </Flex>
          )}
        </Box>
        <Flex
          w="42px"
          h="42px"
          borderRadius="lg"
          bg={`${accent}15`}
          border="1px solid"
          borderColor={`${accent}30`}
          align="center"
          justify="center"
        >
          <Icon as={icon} boxSize={5} color={accent} />
        </Flex>
      </Flex>
    </Box>
  );
};

export default MetricsCard;