// src/pages/AgentConfig.js — R3 Figma exact match
import React, { useState, useEffect } from 'react';
import {
  Box, Flex, Text, Button, Select, Slider, SliderTrack, SliderFilledTrack,
  SliderThumb, HStack, Checkbox, Badge, NumberInput, NumberInputField, useToast,
  Divider, Tooltip,
} from '@chakra-ui/react';
import { useAppData } from '../context/AppDataContext';
import { updateAgentConfig, getAgent } from '../api';

const AgentConfig = () => {
  const { agents, updateAgent } = useAppData();
  const toast = useToast();

  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [agent, setAgent] = useState(null);
  const [topP, setTopP] = useState(0.7);
  const [speed, setSpeed] = useState(0.5);
  const [personality, setPersonality] = useState(0.6);
  const [stability, setStability] = useState(0.9);
  const [maxTokens, setMaxTokens] = useState(10);
  const [capabilities, setCapabilities] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [escalationMinutes, setEscalationMinutes] = useState(10);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (agents.length > 0 && !selectedAgentId) {
      setSelectedAgentId(agents[0].id || agents[0]._id);
    }
  }, [agents, selectedAgentId]);

  useEffect(() => {
    if (!selectedAgentId) return;
    const loadAgent = async () => {
      try {
        const data = await getAgent(selectedAgentId);
        applyAgentData(data);
      } catch {
        const a = agents.find((ag) => (ag.id || ag._id) === selectedAgentId);
        if (a) applyAgentData(a);
      }
    };
    loadAgent();
  }, [selectedAgentId, agents]);

  const applyAgentData = (data) => {
    setAgent(data);
    setTopP(data.parameters?.top_p ?? 0.7);
    setSpeed(data.parameters?.temperature ?? 0.5);
    setPersonality(0.6);
    setStability(0.9);
    setMaxTokens(data.parameters?.max_tokens ?? 10);
    setCapabilities(data.capabilities || []);
    setKnowledgeBases(data.knowledgeBases || []);
    setEscalationMinutes(data.escalationThresholds?.responseTime ? Math.round(data.escalationThresholds.responseTime / 60) || 10 : 10);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAgentConfig(selectedAgentId, {
        parameters: { temperature: speed, max_tokens: maxTokens, top_p: topP },
        capabilities,
        knowledgeBases,
        escalationThresholds: {
          lowConfidence: 0.4,
          negativeSentiment: 0.3,
          responseTime: escalationMinutes * 60,
        },
      });
      updateAgent(selectedAgentId, {
        parameters: { temperature: speed, max_tokens: maxTokens, top_p: topP },
        capabilities,
        knowledgeBases,
      });
      toast({ title: 'Configuration saved', status: 'success', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to save', status: 'error', duration: 2000, position: 'top-right' });
    }
    setSaving(false);
  };

  const handleReset = () => {
    if (agent) applyAgentData(agent);
    toast({ title: 'Configuration reset', status: 'info', duration: 2000, position: 'top-right' });
  };

  const toggleCapability = (capId) => {
    setCapabilities((prev) =>
      prev.map((c) => (c.id === capId ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const toggleKnowledgeBase = (kbId) => {
    setKnowledgeBases((prev) =>
      prev.map((k) => (k.id === kbId ? { ...k, enabled: !k.enabled } : k))
    );
  };

  const sliders = [
    { label: 'Top-p', value: topP, onChange: setTopP, left: '0', right: '1' },
    { label: 'Speed', value: speed, onChange: setSpeed, left: 'Slow', right: 'Fast' },
    { label: 'Personality', value: personality, onChange: setPersonality, left: 'Formal', right: 'Informal' },
    { label: 'Stability', value: stability, onChange: setStability, left: 'Stable', right: 'Variable' },
  ];

  return (
    <Box>
      {/* Header */}
      <Flex justify="space-between" align="center" mb={6}>
        <Flex align="center" gap={4}>
          <Text fontSize="xl" fontWeight="700" color="text.primary">
            Configure your AI Agent
          </Text>
          <Select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            w="200px"
            size="sm"
            borderRadius="full"
            bg="white"
            border="1px solid"
            borderColor="surface.border"
            data-testid="agent-selector"
          >
            {agents.map((a) => (
              <option key={a.id || a._id} value={a.id || a._id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Flex>
        <HStack spacing={3}>
          <Button variant="outline" borderRadius="lg" onClick={handleReset} size="sm">
            Reset Changes
          </Button>
          <Button
            bg="brand.500"
            color="white"
            borderRadius="lg"
            _hover={{ bg: 'brand.400' }}
            onClick={handleSave}
            isLoading={saving}
            size="sm"
          >
            Save Changes
          </Button>
        </HStack>
      </Flex>

      {/* Parameters Section */}
      <Flex justify="space-between" align="center" mb={3}>
        <Text fontSize="sm" color="text.muted" fontWeight="500">Parameters</Text>
        <Flex align="center" gap={2}>
          <Text fontSize="sm" color="text.muted" fontWeight="500">Max Tokens</Text>
          <NumberInput
            value={maxTokens}
            onChange={(_, val) => setMaxTokens(val)}
            min={1}
            max={4096}
            w="60px"
            size="sm"
          >
            <NumberInputField
              borderRadius="lg"
              border="1px solid"
              borderColor="surface.border"
              textAlign="center"
              fontWeight="500"
            />
          </NumberInput>
        </Flex>
      </Flex>

      {/* 4 Slider Cards in a row */}
      <Flex gap={4} mb={8} role="form" data-testid="agent-config-form">
        {sliders.map((slider) => (
          <Box
            key={slider.label}
            flex="1"
            border="1px solid"
            borderColor="surface.border"
            borderRadius="xl"
            p={4}
          >
            <Text fontSize="sm" fontWeight="600" color="text.primary" mb={4}>
              {slider.label}
            </Text>
            <Flex align="center" gap={2}>
              <Text fontSize="xs" color="text.muted" w="50px">{slider.left}</Text>
              <Slider
                value={slider.value}
                onChange={slider.onChange}
                min={0}
                max={1}
                step={0.01}
                flex="1"
              >
                <SliderTrack bg="surface.border" h="4px" borderRadius="full">
                  <SliderFilledTrack bg="brand.500" />
                </SliderTrack>
                <SliderThumb
                  boxSize={4}
                  bg="brand.500"
                  _focus={{ boxShadow: '0 0 0 3px rgba(74,59,124,0.2)' }}
                >
                  {slider.label === 'Top-p' && (
                    <Tooltip label={slider.value.toFixed(1)} placement="top" hasArrow isOpen>
                      <Box position="absolute" top="-28px" bg="brand.500" color="white" borderRadius="md" px={2} py={0.5} fontSize="xs" fontWeight="600">
                        {slider.value.toFixed(1)}
                      </Box>
                    </Tooltip>
                  )}
                </SliderThumb>
              </Slider>
              <Text fontSize="xs" color="text.muted" w="50px" textAlign="right">{slider.right}</Text>
            </Flex>
          </Box>
        ))}
      </Flex>

      <Divider borderColor="surface.divider" mb={6} />

      {/* Capabilities */}
      <Text fontSize="sm" color="text.muted" fontWeight="500" mb={3}>Capabilities</Text>
      <Flex gap={3} mb={8} flexWrap="wrap">
        {capabilities.map((cap) => (
          <Box
            key={cap.id}
            as="button"
            px={4}
            py={2}
            borderRadius="full"
            bg={cap.enabled ? 'brand.500' : 'white'}
            color={cap.enabled ? 'white' : 'text.secondary'}
            border="1px solid"
            borderColor={cap.enabled ? 'brand.500' : 'surface.border'}
            fontSize="sm"
            fontWeight="500"
            cursor="pointer"
            onClick={() => toggleCapability(cap.id)}
            display="flex"
            alignItems="center"
            gap={2}
            transition="all 0.2s"
            _hover={{ borderColor: 'brand.300' }}
          >
            {cap.name}
            {cap.enabled && <Text>✓</Text>}
          </Box>
        ))}
      </Flex>

      <Divider borderColor="surface.divider" mb={6} />

      {/* Knowledge Base Access */}
      <Text fontSize="sm" color="text.muted" fontWeight="500" mb={3}>Knowledge Base Access</Text>
      <Box mb={8}>
        {knowledgeBases.map((kb) => {
          const daysAgo = Math.floor(Math.random() * 18) + 1;
          return (
            <Flex
              key={kb.id}
              justify="space-between"
              align="center"
              py={2}
            >
              <Checkbox
                isChecked={kb.enabled}
                onChange={() => toggleKnowledgeBase(kb.id)}
                colorScheme="purple"
                size="md"
              >
                <Text fontSize="sm" fontWeight={kb.enabled ? '600' : '400'} color="text.primary">
                  {kb.name}
                </Text>
              </Checkbox>
              <Text fontSize="xs" color="text.muted">Last Updated: {daysAgo}d Ago</Text>
            </Flex>
          );
        })}
      </Box>

      <Divider borderColor="surface.divider" mb={6} />

      {/* Escalation Thresholds */}
      <Text fontSize="sm" color="text.muted" fontWeight="500" mb={3}>Escalation Thresholds</Text>
      <Flex align="center" gap={2}>
        <Text fontSize="sm" color="text.primary" fontWeight="500">
          Escalate automatically if Agent has not responded in
        </Text>
        <NumberInput
          value={escalationMinutes}
          onChange={(_, val) => setEscalationMinutes(val)}
          min={1}
          max={60}
          w="60px"
          size="sm"
        >
          <NumberInputField
            borderRadius="lg"
            border="1px solid"
            borderColor="surface.border"
            textAlign="center"
            fontWeight="500"
          />
        </NumberInput>
        <Text fontSize="sm" color="text.primary">minutes</Text>
      </Flex>
    </Box>
  );
};

export default AgentConfig;
