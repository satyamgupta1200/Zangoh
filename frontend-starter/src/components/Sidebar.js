import { Box, VStack, IconButton, Tooltip, Flex, Button, Text } from '@chakra-ui/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiHome, FiFolder, FiZap, FiSettings } from 'react-icons/fi';
import { BsTicketPerforated } from 'react-icons/bs';

const navItems = [
  { icon: FiHome, label: 'Dashboard', path: '/' },
  { icon: BsTicketPerforated, label: 'Conversations', path: '/conversations' },
  { icon: FiFolder, label: 'AI Agents', path: '/agent-config' },
  { icon: FiZap, label: 'Templates', path: '/templates' },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Minimize only when viewing a specific conversation
  const isMinimized = location.pathname.startsWith('/conversation/');

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <Box
      w={isMinimized ? '72px' : '240px'}
      bg="white"
      borderRadius="2xl"
      border="1px solid"
      borderColor="surface.border"
      p={3}
      h="calc(100vh - 52px - 32px)"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      overflow="hidden"
      boxShadow="sm"
    >
      <VStack spacing={2} align={isMinimized ? 'center' : 'stretch'}>
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Box key={item.path}>
              {isMinimized ? (
                <Tooltip label={item.label} placement="right" hasArrow>
                  <IconButton
                    icon={<Icon as={item.icon} boxSize={5} />}
                    aria-label={item.label}
                    variant="ghost"
                    size="lg"
                    w="48px"
                    h="48px"
                    borderRadius="xl"
                    color={active ? 'brand.500' : 'text.muted'}
                    bg={active ? 'surface.hover' : 'transparent'}
                    _hover={{
                      bg: 'surface.hover',
                      color: 'brand.500',
                    }}
                    onClick={() => navigate(item.path)}
                  />
                </Tooltip>
              ) : (
                <Button
                  leftIcon={<Icon as={item.icon} boxSize={5} />}
                  variant="ghost"
                  justifyContent="flex-start"
                  w="full"
                  h="48px"
                  borderRadius="xl"
                  color={active ? 'brand.500' : 'text.muted'}
                  bg={active ? 'surface.hover' : 'transparent'}
                  _hover={{
                    bg: 'surface.hover',
                    color: 'brand.500',
                  }}
                  onClick={() => navigate(item.path)}
                  px={4}
                >
                  <Text ml={3} fontSize="sm" fontWeight={active ? "semibold" : "medium"}>
                    {item.label}
                  </Text>
                </Button>
              )}
            </Box>
          );
        })}
      </VStack>

      <Box width="full">
        {isMinimized ? (
          <Tooltip label="Settings" placement="right" hasArrow>
            <IconButton
              icon={<FiSettings size={20} />}
              aria-label="Settings"
              variant="ghost"
              size="lg"
              w="48px"
              h="48px"
              borderRadius="xl"
              color={location.pathname === '/settings' ? 'brand.500' : "text.muted"}
              _hover={{
                bg: 'surface.hover',
                color: 'brand.500',
              }}
              onClick={() => navigate('/settings')}
            />
          </Tooltip>
        ) : (
          <Button
            leftIcon={<FiSettings size={20} />}
            variant="ghost"
            justifyContent="flex-start"
            w="full"
            h="48px"
            borderRadius="xl"
            color={location.pathname === '/settings' ? 'brand.500' : "text.muted"}
            _hover={{
              bg: 'surface.hover',
              color: 'brand.500',
            }}
            onClick={() => navigate('/settings')}
            px={4}
          >
            <Text ml={3} fontSize="sm" fontWeight={location.pathname === '/settings' ? "semibold" : "medium"}>
              Settings
            </Text>
          </Button>
        )}
      </Box>
    </Box>
  );
};

// Add Icon helper for icons used as components
const Icon = ({ as: IconComponent, ...props }) => {
  return <IconComponent {...props} />;
};

export default Sidebar;