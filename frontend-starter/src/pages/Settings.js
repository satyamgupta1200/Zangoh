// src/pages/Settings.js
import React from 'react';
import { Box, Heading, Text, VStack, FormControl, FormLabel, Switch, Divider, Button } from '@chakra-ui/react';

const Settings = () => {
  return (
    <Box maxW="800px">
      <Heading size="lg" mb={6} color="text.primary">Workstation Settings</Heading>
      
      <VStack spacing={8} align="stretch" bg="white" p={6} borderRadius="xl" border="1px solid" borderColor="surface.border">
        <Box>
          <Heading size="sm" mb={4} color="brand.500">Notifications</Heading>
          <VStack spacing={4} align="stretch">
            <FormControl display="flex" alignItems="center" justifyContent="space-between">
              <FormLabel mb="0">Email Alerts for High Urgency</FormLabel>
              <Switch colorScheme="purple" defaultChecked />
            </FormControl>
            <Divider />
            <FormControl display="flex" alignItems="center" justifyContent="space-between">
              <FormLabel mb="0">Desktop Notifications</FormLabel>
              <Switch colorScheme="purple" defaultChecked />
            </FormControl>
          </VStack>
        </Box>

        <Box>
          <Heading size="sm" mb={4} color="brand.500">AI Supervisor Preferences</Heading>
          <VStack spacing={4} align="stretch">
            <FormControl display="flex" alignItems="center" justifyContent="space-between">
              <FormLabel mb="0">Auto-suggest Response Templates</FormLabel>
              <Switch colorScheme="purple" defaultChecked />
            </FormControl>
            <Divider />
            <FormControl display="flex" alignItems="center" justifyContent="space-between">
              <FormLabel mb="0">Enable Real-time Metrics (SSE)</FormLabel>
              <Switch colorScheme="purple" defaultChecked />
            </FormControl>
          </VStack>
        </Box>
        
        <Box pt={4}>
          <Button bg="brand.500" color="white" _hover={{ bg: 'brand.400' }} size="md" borderRadius="lg">
            Save Changes
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};

export default Settings;
