// src/pages/ConversationView.js — R3 Figma exact match (3-panel)
import React, { useEffect, useState, useRef } from 'react';
import {
  Box, Flex, Text, Button, VStack, Avatar, Badge, Input, IconButton,
  Textarea, useToast, Divider, HStack, Tag, TagLabel,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, useDisclosure, Spinner, FormControl, FormLabel,
} from '@chakra-ui/react';
import {
  FiSend, FiClock, FiMoreVertical, FiChevronDown, FiChevronUp, FiMic, FiMicOff, FiFilter,
} from 'react-icons/fi';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import {
  getConversation, addMessage, interveneInConversation,
  releaseIntervention, updateConversationStatus, addTags, getTemplates,
} from '../api';
import { timeAgo } from '../utils/dateUtils';

const statusColors = {
  active: { bg: '#E8F5E9', color: '#4CAF50' },
  waiting: { bg: '#FFF8E1', color: '#FF9800' },
  resolved: { bg: '#E3F2FD', color: '#2196F3' },
  escalated: { bg: '#FCE4EC', color: '#E91E63' },
};

const ConversationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { conversations, updateConversation } = useAppData();
  const [conversation, setConversation] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [isIntervening, setIsIntervening] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [templates, setTemplates] = useState([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templateFilter, setTemplateFilter] = useState('Onboarding');
  const [templateTab, setTemplateTab] = useState('my');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const chatEndRef = useRef(null);
  const { isOpen: isReleaseOpen, onOpen: onReleaseOpen, onClose: onReleaseClose } = useDisclosure();
  const [releaseNotes, setReleaseNotes] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [variableData, setVariableData] = useState({});
  const [isFillingVariables, setIsFillingVariables] = useState(false);

  // Fetch conversation
  useEffect(() => {
    const fetchConv = async () => {
      try {
        const data = await getConversation(id);
        setConversation(data);
        setIsIntervening(data.humanIntervention?.occurred || false);
      } catch {
        const conv = conversations.find((c) => c.id === id || c._id === id);
        if (conv) {
          setConversation(conv);
          setIsIntervening(conv.humanIntervention?.occurred || false);
        }
      }
    };
    fetchConv();
  }, [id, conversations]);

  // Fetch templates
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const data = await getTemplates();
        setTemplates(data || []);
      } catch { /* ignore */ }
    };
    fetchTemplates();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages]);

  // Sync from context
  useEffect(() => {
    const conv = conversations.find((c) => c.id === id || c._id === id);
    if (conv && conv.messages?.length > (conversation?.messages?.length || 0)) {
      setConversation((prev) => ({ ...prev, messages: conv.messages, metrics: conv.metrics || prev?.metrics }));
    }
  }, [conversations, id]);

  // Voice recognition
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "Voice recognition not supported in this browser", status: "error" });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessageText(prev => prev ? prev + ' ' + transcript : transcript);
    };

    recognition.start();
  };

  const handleSelectTemplate = (template) => {
    const vars = template.content.match(/{{(.*?)}}/g);
    if (vars) {
      const varNames = vars.map(v => v.replace(/{{|}}/g, ''));
      const initialData = {};
      varNames.forEach(v => initialData[v] = '');
      setVariableData(initialData);
      setPreviewTemplate(template);
      setIsFillingVariables(true);
    } else {
      setPreviewTemplate(template);
      setIsFillingVariables(false);
    }
  };

  const getResolvedContent = (content, data) => {
    let resolved = content;
    Object.keys(data).forEach(key => {
      resolved = resolved.replace(new RegExp(`{{${key}}}`, 'g'), data[key] || `[${key}]`);
    });
    return resolved;
  };

  const handleInsertTemplate = () => {
    const resolved = getResolvedContent(previewTemplate.content, variableData);
    setMessageText(resolved);
    setShowTemplates(false);
    setIsFillingVariables(false);
    setVariableData({});
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || sending) return;
    setSending(true);
    try {
      await addMessage(id, { sender: 'supervisor', text: messageText.trim() });
      setConversation((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []), { sender: 'supervisor', text: messageText.trim(), timestamp: new Date() }],
      }));
      setMessageText('');
      toast({ title: 'Message sent', status: 'success', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to send', status: 'error', duration: 2000, position: 'top-right' });
    }
    setSending(false);
  };

  const handleIntervene = async () => {
    try {
      await interveneInConversation(id, 'supervisor-001', 'Taking over conversation');
      setIsIntervening(true);
      const update = { 
        status: 'escalated',
        humanIntervention: { occurred: true, supervisorId: 'supervisor-001', timestamp: new Date() }
      };
      setConversation((prev) => ({ ...prev, ...update }));
      updateConversation(id, update);
      toast({ title: 'You have taken over this conversation', status: 'info', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to intervene', status: 'error', duration: 2000, position: 'top-right' });
    }
  };

  const handleRelease = async () => {
    try {
      await releaseIntervention(id, releaseNotes);
      setIsIntervening(false);
      const update = { status: 'active', supervisorNotes: releaseNotes };
      setConversation((prev) => ({ ...prev, ...update }));
      updateConversation(id, update);
      onReleaseClose();
      setReleaseNotes('');
      toast({ title: 'Control returned to AI agent', status: 'success', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to release', status: 'error', duration: 2000, position: 'top-right' });
    }
  };

  const handleResolve = async () => {
    try {
      await updateConversationStatus(id, 'resolved');
      setConversation((prev) => ({ ...prev, status: 'resolved' }));
      updateConversation(id, { status: 'resolved' });
      toast({ title: 'Conversation resolved', status: 'success', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to resolve', status: 'error', duration: 2000, position: 'top-right' });
    }
  };

  if (!conversation) {
    return (
      <Flex justify="center" align="center" h="100%">
        <Spinner color="brand.500" size="lg" />
      </Flex>
    );
  }

  const convStatus = conversation.status || 'active';
  const sColor = statusColors[convStatus] || statusColors.active;

  return (
    <Flex gap={4} h="100%" align="stretch">
      {/* Card 1: Customer List */}
      <Box w="280px" bg="white" borderRadius="2xl" border="1px solid" borderColor="surface.border" p={4} overflowY="auto" display={{ base: 'none', lg: 'block' }}>
        <Text fontSize="lg" fontWeight="700" color="text.primary" mb={4}>Customer Conversations</Text>
        <VStack spacing={3} align="stretch">
          {conversations.map((conv) => (
            <Box 
              key={conv.id || conv._id} 
              p={3} border="1px solid" 
              borderColor={(conv.id || conv._id) === id ? 'brand.200' : 'surface.border'}
              borderRadius="xl" bg={(conv.id || conv._id) === id ? 'brand.50' : 'transparent'}
              cursor="pointer" onClick={() => navigate(`/conversation/${conv.id || conv._id}`)}
              _hover={{ bg: 'surface.bg' }}
            >
              <Flex gap={3} align="center">
                <Avatar size="sm" name={conv.customer?.name} />
                <Box flex="1">
                  <Text fontSize="sm" fontWeight="600">{conv.customer?.name}</Text>
                  <Text fontSize="xs" color="text.muted">#{conv.customer?.id}</Text>
                </Box>
              </Flex>
              <Flex gap={2} mt={2}>
                <Badge borderRadius="full" px={2} bg={statusColors[conv.status]?.bg} color={statusColors[conv.status]?.color} fontSize="10px">{conv.status}</Badge>
                <HStack spacing={1} color="text.muted">
                  <FiClock size={10} />
                  <Text fontSize="10px">5m</Text>
                </HStack>
              </Flex>
            </Box>
          ))}
        </VStack>
      </Box>

      {/* Card 2: Chat Interface */}
      <Box flex="1" bg="white" borderRadius="2xl" border="1px solid" borderColor="surface.border" display="flex" flexDirection="column" overflow="hidden">
        {/* Chat Header */}
        <Flex justify="space-between" align="center" p={4} borderBottom="1px solid" borderColor="surface.divider">
          <Flex gap={3} align="center">
            <Avatar size="md" name={conversation.customer?.name} />
            <Box>
              <Text fontWeight="700">{conversation.customer?.name} - #{conversation.customer?.id}</Text>
              <HStack spacing={2} mt={1}>
                <Badge borderRadius="full" px={2} bg={sColor.bg} color={sColor.color} fontSize="xs">{convStatus}</Badge>
                <Badge borderRadius="full" px={2} variant="outline" color="text.muted" fontSize="xs">
                  <Flex align="center" gap={1}><FiClock size={10} /> 5m</Flex>
                </Badge>
              </HStack>
            </Box>
          </Flex>
          <Button bg="brand.500" color="white" _hover={{ bg: 'brand.400' }} size="sm" borderRadius="lg" px={6} onClick={handleIntervene}>Take Over</Button>
        </Flex>

        {/* Messages area */}
        <Box flex="1" overflowY="auto" p={6}>
          <VStack spacing={6} align="stretch">
            {(conversation.messages || []).map((msg, i) => {
              const isCust = msg.sender === 'customer';
              return (
                <Flex key={i} justify={isCust ? 'flex-start' : 'flex-end'}>
                  <Box maxW="80%">
                    {isCust ? (
                      <Flex gap={3}>
                        <Avatar size="sm" name={conversation.customer?.name} mt={1} />
                        <Box bg="#F5F5F7" p={4} borderRadius="2xl" borderBottomLeftRadius="0">
                          <Text fontSize="sm" lineHeight="tall">{msg.text}</Text>
                        </Box>
                      </Flex>
                    ) : (
                      <Box bg="white" border="1px solid" borderColor="surface.border" p={4} borderRadius="2xl" borderBottomRightRadius="0">
                        <Flex gap={2} mb={1}>
                          <Badge bg="brand.500" color="white" fontSize="9px" px={1.5} borderRadius="md" h="fit-content">+ Chat</Badge>
                          <Text fontSize="sm" lineHeight="tall" display="inline">{msg.text}</Text>
                        </Flex>
                      </Box>
                    )}
                  </Box>
                </Flex>
              );
            })}
            <div ref={chatEndRef} />
          </VStack>
        </Box>

        {/* Input tray */}
        <Box p={4} borderTop="1px solid" borderColor="surface.divider">
          <Flex bg="surface.bg" borderRadius="2xl" p={2} align="center" gap={2}>
            <Textarea
              placeholder="Respond" variant="unstyled" rows={1} px={4} fontSize="sm"
              value={messageText} onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
            />
            <Flex align="center" gap={2} pr={2}>
              <Avatar size="xs" src="" />
              <Button size="xs" variant="ghost" rightIcon={<FiChevronDown size={12} />} onClick={() => setShowTemplates(!showTemplates)}>Template</Button>
              <IconButton icon={<FiSend size={18} />} variant="ghost" color="brand.500" onClick={handleSendMessage} aria-label="Send" />
            </Flex>
          </Flex>
        </Box>
      </Box>

      {/* Card 3: Details & Feedback */}
      <Box w="300px" bg="white" borderRadius="2xl" border="1px solid" borderColor="surface.border" p={4} overflowY="auto" display={{ base: 'none', xl: 'block' }}>
        <Text fontSize="lg" fontWeight="700" color="text.primary" mb={4}>Customer Details</Text>
        <Box bg="surface.bg" p={4} borderRadius="2xl" mb={4}>
          <Flex gap={3} align="center" mb={3}>
            <Avatar size="lg" name={conversation.customer?.name} />
            <Box>
              <Text fontWeight="700">{conversation.customer?.name}</Text>
              <Text fontSize="xs" color="text.muted">#{conversation.customer?.id}</Text>
            </Box>
          </Flex>
          <Text fontSize="xs" color="text.secondary" lineHeight="shorter">1234 Elm Street, Suite 567, Springfield, IL 62704, United States</Text>
        </Box>

        <Text fontSize="xs" fontWeight="700" color="text.muted" mb={2} textTransform="uppercase">Conversation Metrics</Text>
        <Flex gap={2} mb={6}>
          <Badge borderRadius="full" px={3} py={1} bg={sColor.bg} color={sColor.color} fontSize="xs">{convStatus}</Badge>
          <Badge borderRadius="full" px={3} py={1} variant="outline" color="text.muted" fontSize="xs">
            <Flex align="center" gap={1}><FiClock size={12} /> 5m</Flex>
          </Badge>
        </Flex>

        <Text fontSize="xs" fontWeight="700" color="text.muted" mb={2} textTransform="uppercase">Tags</Text>
        <Flex gap={2} mb={6} flexWrap="wrap">
          {['Return', 'Parcel'].map(t => (
            <Badge key={t} borderRadius="full" px={3} py={0.5} bg="surface.hover" color="text.secondary" fontSize="xs">#{t}</Badge>
          ))}
        </Flex>

        <Divider mb={6} />
        
        <Text fontSize="xs" fontWeight="700" color="text.muted" mb={2} textTransform="uppercase">Feedback Notes</Text>
        <Textarea 
          placeholder="Write here..." value={feedbackNotes} onChange={(e) => setFeedbackNotes(e.target.value)}
          bg="surface.notes" border="none" borderRadius="xl" rows={8} fontSize="sm" _focus={{ outline: 'none' }} mb={4}
        />
        <Button w="100%" bg="brand.500" color="white" _hover={{ bg: 'brand.400' }} borderRadius="lg" size="lg" onClick={handleResolve}>Mark as Resolved</Button>
      </Box>

      {/* Template selector overlay */}
      {showTemplates && (
        <Box position="absolute" bottom="100px" left="50%" transform="translateX(-50%)" w="94%" h="500px" bg="white" borderRadius="2xl" border="1px solid" borderColor="surface.border" boxShadow="2xl" zIndex={20} overflow="hidden">
          <Flex h="100%">
            {/* Template Sidebar */}
            <Box w="200px" borderRight="1px solid" borderColor="surface.divider" p={4} overflowY="auto">
              <Text fontSize="xs" fontWeight="700" color="text.muted" mb={4} textTransform="uppercase">Categories</Text>
              <VStack align="stretch" spacing={1}>
                {['All', 'Onboarding', 'Return', 'Shipping', 'Refund'].map(cat => (
                  <Box 
                    key={cat} p={2} borderRadius="lg" cursor="pointer" fontSize="sm"
                    bg={templateFilter === cat ? 'brand.50' : 'transparent'}
                    color={templateFilter === cat ? 'brand.500' : 'text.secondary'}
                    onClick={() => setTemplateFilter(cat)}
                  >
                    {cat}
                  </Box>
                ))}
              </VStack>
            </Box>

            {/* Template Main Area */}
            <Box flex="1" p={4} overflowY="auto">
              {isFillingVariables ? (
                <Box>
                  <Text fontWeight="600" color="text.primary" mb={4}>Fill Variables</Text>
                  <VStack spacing={4} align="stretch">
                    {Object.keys(variableData).map(key => (
                      <Box key={key}>
                        <Text fontSize="xs" color="text.muted" mb={1} textTransform="capitalize">{key.replace(/_/g, ' ')}</Text>
                        <Input size="sm" placeholder={`Enter ${key}...`} value={variableData[key]} onChange={(e) => setVariableData(prev => ({ ...prev, [key]: e.target.value }))} borderRadius="lg" />
                      </Box>
                    ))}
                  </VStack>
                  <Button mt={6} size="sm" variant="ghost" color="brand.500" onClick={() => setIsFillingVariables(false)} leftIcon={<Text>←</Text>}>Back to Templates</Button>
                </Box>
              ) : (
                <Box>
                  <Text fontWeight="600" color="text.primary" mb={3}>Response Templates</Text>
                  <Flex gap={2} mb={4}>
                    <Button size="xs" borderRadius="full" bg={templateTab === 'my' ? 'brand.500' : 'white'} color={templateTab === 'my' ? 'white' : 'text.secondary'} border="1px solid" borderColor={templateTab === 'my' ? 'brand.500' : 'surface.border'} onClick={() => setTemplateTab('my')}>My Templates</Button>
                    <Button size="xs" borderRadius="full" bg={templateTab === 'shared' ? 'brand.500' : 'white'} color={templateTab === 'shared' ? 'white' : 'text.secondary'} border="1px solid" borderColor={templateTab === 'shared' ? 'brand.500' : 'surface.border'} onClick={() => setTemplateTab('shared')}>Shared Templates</Button>
                  </Flex>
                  <Flex gap={3} flexWrap="wrap">
                    {templates.map((tmpl) => (
                      <Box key={tmpl.id || tmpl._id} w="calc(50% - 6px)" border="1px dashed" borderColor="surface.border" borderRadius="xl" p={3} cursor="pointer" _hover={{ borderColor: 'brand.300', bg: 'surface.bg' }} onClick={() => handleSelectTemplate(tmpl)}>
                        <Box bg="surface.bg" borderRadius="lg" p={2} mb={2}>
                          <Flex align="center" gap={1} mb={1}>
                            <Badge bg="brand.500" color="white" borderRadius="md" fontSize="xs" px={1.5}>+ Chat</Badge>
                            <Text fontSize="xs" color="text.secondary" noOfLines={2}>{tmpl.content?.slice(0, 60)}...</Text>
                          </Flex>
                        </Box>
                        <Text fontSize="xs" fontWeight="500" color="text.primary" mb={1}>{tmpl.name}</Text>
                      </Box>
                    ))}
                  </Flex>
                </Box>
              )}
            </Box>
            <Box w="240px" borderLeft="1px solid" borderColor="surface.border" p={4} bg="surface.bg" borderTopRightRadius="xl" borderBottomRightRadius="xl">
              <Text fontWeight="600" color="text.primary" mb={4}>Live Preview</Text>
              {previewTemplate ? (
                <>
                  <Box bg="white" borderRadius="xl" p={3} mb={4} border="1px solid" borderColor="surface.border">
                    <Flex align="flex-start" gap={2}>
                      <Badge bg="brand.500" color="white" borderRadius="md" fontSize="xs" px={1.5} flexShrink={0}>+ Chat</Badge>
                      <Text fontSize="xs" color="text.primary">{getResolvedContent(previewTemplate.content, variableData)}</Text>
                    </Flex>
                  </Box>
                  <Flex gap={2} justify="flex-end">
                    <Button size="sm" variant="outline" borderRadius="lg" onClick={() => {setShowTemplates(false); setIsFillingVariables(false);}}>Cancel</Button>
                    <Button size="sm" bg="brand.500" color="white" borderRadius="lg" _hover={{ bg: 'brand.400' }} onClick={handleInsertTemplate}>Insert Message</Button>
                  </Flex>
                </>
              ) : (
                <Flex align="center" justify="center" h="150px" border="1px dashed" borderColor="surface.border" borderRadius="xl"><Text fontSize="xs" color="text.muted">Select a template to preview</Text></Flex>
              )}
            </Box>
          </Flex>
        </Box>
      )}

      <Modal isOpen={isReleaseOpen} onClose={onReleaseClose} isCentered>
        <ModalOverlay />
        <ModalContent bg="white" borderRadius="xl">
          <ModalHeader color="text.primary" fontSize="md">Return Control to AI</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text fontSize="sm" color="text.secondary" mb={3}>
              Add notes for the AI agent:
            </Text>
            <Textarea
              placeholder="Enter supervisor notes..."
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              borderRadius="lg"
              rows={4}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onReleaseClose} size="sm">Cancel</Button>
            <Button bg="brand.500" color="white" _hover={{ bg: 'brand.400' }} onClick={handleRelease} size="sm" borderRadius="lg">
              Return Control
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Flex>
  );
};

export default ConversationView;
