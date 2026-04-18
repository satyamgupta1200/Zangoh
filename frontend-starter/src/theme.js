// src/theme.js — Light theme matching R3 Figma designs
import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
  fonts: {
    heading: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  colors: {
    brand: {
      50: '#F0EBF8',
      100: '#E0D5F0',
      200: '#C1ABE1',
      300: '#A281D2',
      400: '#7B5BB5',
      500: '#4A3B7C',  // Primary purple (from Figma header)
      600: '#3D3166',
      700: '#302750',
      800: '#231D3A',
      900: '#161324',
    },
    surface: {
      bg: '#F7F7F8',
      hover: '#F0F2F5',
      border: '#EBEBEB',
      divider: '#F0F2F5',
      card: '#FFFFFF',
      notes: '#FFF3A1', // Yellow for feedback notes
    },
    text: {
      primary: '#1A1A2E',
      secondary: '#6B6B80',
      muted: '#9999AA',
      inverse: '#FFFFFF',
    },
    status: {
      active: '#4CAF50',
      activeBg: '#E8F5E9',
      waiting: '#FF9800',
      waitingBg: '#FFF8E1',
      resolved: '#2196F3',
      resolvedBg: '#E3F2FD',
      escalated: '#E91E63',
      escalatedBg: '#FCE4EC',
    },
    accent: {
      green: '#4CAF50',
      yellow: '#FFD54F',
      red: '#E53935',
      blue: '#42A5F5',
      purple: '#4A3B7C',
    },
  },
  styles: {
    global: {
      body: {
        bg: '#F7F7F8',
        color: '#1A1A2E',
        fontFamily: "'Inter', sans-serif",
      },
      '*::-webkit-scrollbar': {
        width: '6px',
      },
      '*::-webkit-scrollbar-track': {
        bg: '#F0F0F3',
      },
      '*::-webkit-scrollbar-thumb': {
        bg: '#D0D0D8',
        borderRadius: 'full',
      },
    },
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: '500',
        borderRadius: 'full',
        fontSize: 'sm',
      },
      variants: {
        primary: {
          bg: 'brand.500',
          color: 'white',
          _hover: { bg: 'brand.400', transform: 'translateY(-1px)' },
          _active: { bg: 'brand.600' },
        },
        outline: {
          border: '1px solid',
          borderColor: 'surface.border',
          color: 'text.primary',
          bg: 'white',
          _hover: { bg: 'surface.hover' },
        },
        ghost: {
          color: 'text.secondary',
          _hover: { bg: 'surface.hover', color: 'text.primary' },
        },
      },
    },
    Card: {
      baseStyle: {
        container: {
          bg: 'white',
          borderRadius: 'xl',
          border: '1px solid',
          borderColor: 'surface.border',
          boxShadow: 'none',
        },
      },
    },
    Input: {
      variants: {
        outline: {
          field: {
            bg: 'white',
            border: '1px solid',
            borderColor: 'surface.border',
            borderRadius: 'lg',
            _focus: {
              borderColor: 'brand.500',
              boxShadow: '0 0 0 1px #4A3B7C',
            },
          },
        },
      },
    },
    Select: {
      variants: {
        outline: {
          field: {
            bg: 'white',
            border: '1px solid',
            borderColor: 'surface.border',
            borderRadius: 'full',
            _focus: {
              borderColor: 'brand.500',
            },
          },
        },
      },
    },
    Tabs: {
      variants: {
        pill: {
          tab: {
            borderRadius: 'full',
            fontWeight: '500',
            fontSize: 'sm',
            px: 4,
            py: 2,
            color: 'text.secondary',
            border: '1px solid',
            borderColor: 'surface.border',
            mr: 2,
            _selected: {
              bg: 'brand.500',
              color: 'white',
              borderColor: 'brand.500',
            },
          },
          tablist: {
            gap: 0,
          },
        },
      },
    },
    Badge: {
      variants: {
        status: {
          borderRadius: 'full',
          px: 3,
          py: 1,
          fontSize: 'xs',
          fontWeight: '500',
        },
      },
    },
    Slider: {
      baseStyle: {
        track: {
          bg: 'surface.border',
        },
        filledTrack: {
          bg: 'brand.500',
        },
        thumb: {
          bg: 'brand.500',
          borderColor: 'brand.500',
        },
      },
    },
  },
});

export default theme;