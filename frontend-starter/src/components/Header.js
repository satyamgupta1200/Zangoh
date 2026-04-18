// src/components/Header.js — Full-width purple header bar (R3 Figma)
import React from 'react';
import { Flex, Text, Avatar, Box } from '@chakra-ui/react';

const Header = () => {
  return (
    <Flex
      as="header"
      w="100%"
      h="52px"
      bg="brand.500"
      align="center"
      justify="space-between"
      px={6}
      borderRadius="xl"
      mx="auto"
    >
      <Text color="white" fontWeight="600" fontSize="sm">
        ABC Company
      </Text>
      <Avatar
        size="sm"
        name="Supervisor"
        src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
        border="2px solid"
        borderColor="whiteAlpha.400"
      />
    </Flex>
  );
};

export default Header;
