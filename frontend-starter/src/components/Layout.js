import { Box, Flex, VStack } from '@chakra-ui/react';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <Box h="100vh" bg="#F0F2F5" p={6} overflow="hidden">
      <VStack spacing={6} align="stretch" h="100%">
        <Header />
        <Flex gap={6} align="flex-start" h="calc(100vh - 52px - 64px - 32px)">
          <Sidebar />
          <Box flex="1" h="100%" overflowY="auto" pb={4} pr={2}>
            {children}
          </Box>
        </Flex>
      </VStack>
    </Box>
  );
};

export default Layout;