// src/pages/Templates.js — R3 Figma exact match (with Edit Template view)
import React, { useState, useEffect } from 'react';
import {
  Box, Flex, Text, Button, Input, IconButton, VStack, Badge, HStack,
  Select, Textarea, Checkbox, useToast, Spinner, Divider,
} from '@chakra-ui/react';
import { FiPlus, FiFilter, FiSearch, FiTrash2, FiEdit2, FiArrowRight, FiMoreVertical } from 'react-icons/fi';
import { getTemplates, createTemplate, updateTemplate, deleteTemplate } from '../api';

const filterCategories = [
  { label: 'All', section: null },
  { label: 'Popular', section: null },
  { label: 'Onboarding', section: 'Use Cases' },
  { label: 'Return', section: 'Use Cases' },
  { label: 'Engagement', section: 'Use Cases' },
  { label: 'Transaction', section: 'Use Cases' },
  { label: 'Website', section: 'Channels' },
  { label: 'Mobile', section: 'Channels' },
  { label: 'Messenger', section: 'Channels' },
];

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [tab, setTab] = useState('my');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    category: 'greeting',
    content: '',
    isShared: false,
  });
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const toast = useToast();

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await getTemplates();
      setTemplates(data || []);
    } catch {
      toast({ title: 'Failed to load templates', status: 'error', duration: 2000, position: 'top-right' });
    }
    setLoading(false);
  };

  useEffect(() => { fetchTemplates(); }, []);

  const openEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template?.name || '',
      title: template?.name || '',
      category: template?.category || 'greeting',
      content: template?.content || '',
      isShared: template?.isShared || false,
    });
    setIsEditing(true);
  };

  const openCreate = () => {
    setEditingTemplate(null);
    setFormData({ name: '', title: '', category: 'greeting', content: '', isShared: false });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.content) {
      toast({ title: 'Name and content required', status: 'warning', duration: 2000, position: 'top-right' });
      return;
    }
    setSaving(true);
    try {
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id || editingTemplate._id, formData);
        toast({ title: 'Template updated', status: 'success', duration: 2000, position: 'top-right' });
      } else {
        await createTemplate(formData);
        toast({ title: 'Template created', status: 'success', duration: 2000, position: 'top-right' });
      }
      setIsEditing(false);
      fetchTemplates();
    } catch {
      toast({ title: 'Failed to save', status: 'error', duration: 2000, position: 'top-right' });
    }
    setSaving(false);
  };

  const handleDelete = async (templateId) => {
    try {
      await deleteTemplate(templateId);
      setTemplates((prev) => prev.filter((t) => (t.id || t._id) !== templateId));
      toast({ title: 'Template deleted', status: 'info', duration: 2000, position: 'top-right' });
    } catch {
      toast({ title: 'Failed to delete', status: 'error', duration: 2000, position: 'top-right' });
    }
  };

  if (loading) {
    return <Flex justify="center" align="center" h="60vh"><Spinner color="brand.500" size="lg" /></Flex>;
  }

  // Edit Template View
  if (isEditing) {
    return (
      <Box mx={-6} mt={-6}>
        {/* Header bar */}
        <Flex justify="space-between" align="center" p={4} borderBottom="1px solid" borderColor="surface.border">
          <Flex align="center" gap={4}>
            <Text fontSize="sm" color="text.muted" cursor="pointer" onClick={() => setIsEditing(false)} _hover={{ color: 'brand.500' }}>
              Response Templates
            </Text>
          </Flex>
          <Button bg="brand.500" color="white" borderRadius="full" _hover={{ bg: 'brand.400' }} size="sm" onClick={openCreate}>
            Create Template
          </Button>
        </Flex>

        <Flex p={6} gap={6}>
          {/* Edit form */}
          <Box
            flex="1"
            bg="surface.bg"
            borderRadius="xl"
            p={6}
          >
            <Text fontSize="xl" fontWeight="700" color="text.primary" mb={6}>
              {editingTemplate ? 'Edit Template' : 'Create Template'}
            </Text>

            <Box bg="white" borderRadius="xl" p={6} border="1px solid" borderColor="surface.border">
              <VStack spacing={4} align="stretch">
                <Box>
                  <Text fontSize="xs" color="text.muted" mb={1}>Name</Text>
                  <Input
                    placeholder="Template name"
                    value={formData.name}
                    onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                    borderRadius="lg"
                  />
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.muted" mb={1}>Title</Text>
                  <Input
                    placeholder="Say Hi to welcome new visitors!"
                    value={formData.title}
                    onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                    borderRadius="lg"
                  />
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.muted" mb={1}>Category</Text>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData(p => ({ ...p, category: e.target.value }))}
                    borderRadius="lg"
                  >
                    <option value="greeting">Chat</option>
                    <option value="shipping">Shipping</option>
                    <option value="returns">Returns</option>
                    <option value="escalation">Escalation</option>
                    <option value="resolution">Resolution</option>
                    <option value="followup">Follow-up</option>
                    <option value="general">Message</option>
                  </Select>
                </Box>
                <Box>
                  <Text fontSize="xs" color="text.muted" mb={1}>Content</Text>
                  <Textarea
                    placeholder="Hi <user name>! Welcome to <company name>. How may I be of help today?"
                    value={formData.content}
                    onChange={(e) => setFormData(p => ({ ...p, content: e.target.value }))}
                    borderRadius="lg"
                    rows={4}
                  />
                  {/* Mini toolbar */}
                  <Flex gap={1} mt={2} borderTop="1px solid" borderColor="surface.divider" pt={2}>
                    {['↩', '↪', 'Sans Serif', 'T↕', 'B', 'I', 'U', 'A↕', 'E↕', '≡', '≡', '⊞', '⊞'].map((icon, i) => (
                      <Box key={i} px={1.5} py={0.5} fontSize="xs" color="text.muted" cursor="pointer" _hover={{ color: 'text.primary' }}>
                        {icon}
                      </Box>
                    ))}
                  </Flex>
                </Box>
              </VStack>
            </Box>

            <Flex justify="space-between" align="center" mt={6}>
              <Button
                bg={formData.isShared ? 'brand.500' : 'white'}
                color={formData.isShared ? 'white' : 'text.secondary'}
                border="1px solid"
                borderColor={formData.isShared ? 'brand.500' : 'surface.border'}
                borderRadius="full"
                onClick={() => setFormData(p => ({ ...p, isShared: !p.isShared }))}
                size="sm"
                leftIcon={formData.isShared ? <Text>✓</Text> : null}
              >
                Share with Team
              </Button>
              <HStack spacing={3}>
                <Button variant="outline" borderRadius="lg" onClick={() => setIsEditing(false)} size="sm">Cancel</Button>
                <Button bg="brand.500" color="white" borderRadius="lg" _hover={{ bg: 'brand.400' }} onClick={handleSave} isLoading={saving} size="sm">Save</Button>
              </HStack>
            </Flex>
          </Box>

          {/* Preview */}
          <Box w="360px" bg="surface.bg" borderRadius="xl" p={6}>
            <Text fontSize="xl" fontWeight="700" color="text.primary" mb={6}>Preview</Text>
            <Box bg="white" borderRadius="xl" p={6} border="1px solid" borderColor="surface.border" minH="200px">
              {formData.content && (
                <Flex align="flex-start" gap={2} mt={8}>
                  <Badge bg="brand.500" color="white" borderRadius="md" fontSize="xs" px={1.5} flexShrink={0}>+ Chat</Badge>
                  <Text fontSize="sm" color="text.primary">{formData.content}</Text>
                  <IconButton icon={<FiMoreVertical />} variant="ghost" size="xs" ml="auto" aria-label="More" />
                </Flex>
              )}
            </Box>
          </Box>
        </Flex>
      </Box>
    );
  }

  // Templates List View
  return (
    <Flex mx={-6} mt={-6} h="calc(100vh - 160px)">
      {/* Sidebar */}
      <Box w="220px" borderRight="1px solid" borderColor="surface.border" p={4} overflowY="auto">
        <Flex gap={2} mb={4}>
          <Flex align="center" bg="surface.bg" borderRadius="full" px={3} py={1.5} flex="1" gap={2}>
            <FiSearch size={14} color="#9999AA" />
            <Input placeholder="Search" variant="unstyled" size="xs" />
          </Flex>
          <IconButton icon={<FiFilter size={14} />} variant="ghost" size="sm" borderRadius="lg" border="1px solid" borderColor="surface.border" aria-label="Filter" />
        </Flex>

        {filterCategories.map((cat, i) => {
          const isFirst = i === 0 || filterCategories[i - 1]?.section !== cat.section;
          return (
            <Box key={cat.label}>
              {cat.section && isFirst && (
                <Text fontSize="xs" color="text.muted" mt={3} mb={1}>{cat.section}</Text>
              )}
              <Box
                px={3}
                py={2}
                borderRadius="lg"
                fontSize="sm"
                cursor="pointer"
                bg={filter === cat.label ? 'brand.500' : 'transparent'}
                color={filter === cat.label ? 'white' : 'text.secondary'}
                _hover={{ bg: filter === cat.label ? 'brand.500' : 'surface.bg' }}
                onClick={() => setFilter(cat.label)}
                fontWeight={filter === cat.label ? '500' : '400'}
                mb={0.5}
              >
                {cat.label}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Main content */}
      <Box flex="1" p={6} overflowY="auto">
        {/* Header */}
        <Flex justify="space-between" align="center" mb={4}>
          <Text fontSize="xl" fontWeight="700" color="text.primary">Response Templates</Text>
          <Button bg="brand.500" color="white" borderRadius="full" _hover={{ bg: 'brand.400' }} leftIcon={<FiPlus />} size="sm" onClick={openCreate}>
            Create Template
          </Button>
        </Flex>

        {/* Tabs */}
        <Flex gap={2} mb={6}>
          <Button
            size="sm"
            borderRadius="full"
            bg={tab === 'my' ? 'brand.500' : 'white'}
            color={tab === 'my' ? 'white' : 'text.secondary'}
            border="1px solid"
            borderColor={tab === 'my' ? 'brand.500' : 'surface.border'}
            onClick={() => setTab('my')}
          >
            My Templates
          </Button>
          <Button
            size="sm"
            borderRadius="full"
            bg={tab === 'shared' ? 'brand.500' : 'white'}
            color={tab === 'shared' ? 'white' : 'text.secondary'}
            border="1px solid"
            borderColor={tab === 'shared' ? 'brand.500' : 'surface.border'}
            onClick={() => setTab('shared')}
          >
            Shared Templates
          </Button>
        </Flex>

        {/* Template Grid */}
        <Flex gap={4} flexWrap="wrap">
          {templates
            .filter(t => tab === 'shared' ? t.isShared : true)
            .map((template) => (
            <Box
              key={template.id || template._id}
              w="calc(33.333% - 11px)"
              border="1px dashed"
              borderColor={selectedId === (template.id || template._id) ? 'brand.500' : 'surface.border'}
              borderRadius="xl"
              p={4}
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ borderColor: 'brand.300' }}
              onClick={() => setSelectedId(template.id || template._id)}
              position="relative"
            >
              {/* Chat preview area */}
              <Box bg="surface.bg" borderRadius="lg" p={3} mb={3} minH="60px">
                <Flex align="flex-start" gap={2}>
                  <Badge bg="brand.500" color="white" borderRadius="md" fontSize="xs" px={1.5} flexShrink={0}>+ Chat</Badge>
                  <Text fontSize="xs" color="text.secondary" noOfLines={2}>{template.content?.slice(0, 80)}...</Text>
                  <IconButton icon={<FiMoreVertical />} variant="ghost" size="xs" ml="auto" aria-label="More" />
                </Flex>
              </Box>

              {/* Title */}
              <Text fontSize="sm" fontWeight="500" color="text.primary" mb={2} noOfLines={2}>
                {template.name}
              </Text>

              {/* Metadata chips */}
              <Flex gap={1} flexWrap="wrap">
                <Badge bg="surface.bg" color="text.muted" borderRadius="full" fontSize="xs" px={2} py={0.5}>
                  💬 {template.category === 'general' ? 'Message' : 'Chat'}
                </Badge>
                <Badge bg="surface.bg" color="text.muted" borderRadius="full" fontSize="xs" px={2} py={0.5}>
                  👤 {Math.floor(Math.random() * 2000) + 500}
                </Badge>
                <Badge bg="surface.bg" color="text.muted" borderRadius="full" fontSize="xs" px={2} py={0.5}>
                  📅 Feb {Math.floor(Math.random() * 28) + 1}
                </Badge>
              </Flex>

              {/* Action icons (show on selected) */}
              {selectedId === (template.id || template._id) && (
                <Flex justify="center" gap={2} mt={3}>
                  <IconButton
                    icon={<FiTrash2 size={14} />}
                    variant="ghost"
                    size="sm"
                    borderRadius="full"
                    bg="surface.bg"
                    color="accent.red"
                    _hover={{ bg: '#FCE4EC' }}
                    onClick={(e) => { e.stopPropagation(); handleDelete(template.id || template._id); }}
                    aria-label="Delete"
                  />
                  <IconButton
                    icon={<FiEdit2 size={14} />}
                    variant="ghost"
                    size="sm"
                    borderRadius="full"
                    bg="surface.bg"
                    color="text.secondary"
                    _hover={{ bg: 'surface.hover' }}
                    onClick={(e) => { e.stopPropagation(); openEdit(template); }}
                    aria-label="Edit"
                  />
                  <IconButton
                    icon={<FiArrowRight size={14} />}
                    variant="ghost"
                    size="sm"
                    borderRadius="full"
                    bg="surface.bg"
                    color="text.secondary"
                    _hover={{ bg: 'surface.hover' }}
                    aria-label="Use"
                  />
                </Flex>
              )}
            </Box>
          ))}
        </Flex>

        {templates.length === 0 && (
          <Flex justify="center" align="center" h="200px">
            <Text color="text.muted">No templates found</Text>
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default Templates;
