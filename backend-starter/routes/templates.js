// routes/templates.js
const express = require('express');
const router = express.Router();
const ResponseTemplate = require('../models/responseTemplate');
const { simulateDelay, generateId } = require('../utils/helpers');

// GET /api/templates — list all templates
router.get('/', async (req, res, next) => {
  try {
    const { category, shared } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (shared !== undefined) filter.isShared = shared === 'true';

    const templates = await ResponseTemplate.find(filter).sort({ createdAt: -1 });
    await simulateDelay(200);
    res.json(templates);
  } catch (error) {
    next(error);
  }
});

// GET /api/templates/:id — single template
router.get('/:id', async (req, res, next) => {
  try {
    const template = await ResponseTemplate.findOne({ id: req.params.id });
    if (!template) return res.status(404).json({ message: 'Template not found' });
    await simulateDelay(150);
    res.json(template);
  } catch (error) {
    next(error);
  }
});

// POST /api/templates — create
router.post('/', async (req, res, next) => {
  try {
    const { name, category, content, variables, isShared, createdBy } = req.body;
    if (!name || !category || !content) {
      return res.status(400).json({ message: 'Name, category, and content are required' });
    }

    const template = new ResponseTemplate({
      id: generateId('tmpl'),
      name,
      category,
      content,
      variables: variables || [],
      isShared: isShared || false,
      createdBy: createdBy || 'supervisor-001',
    });

    await template.save();
    await simulateDelay(200);
    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/templates/:id — update
router.patch('/:id', async (req, res, next) => {
  try {
    const template = await ResponseTemplate.findOne({ id: req.params.id });
    if (!template) return res.status(404).json({ message: 'Template not found' });

    const { name, category, content, variables, isShared } = req.body;
    if (name !== undefined) template.name = name;
    if (category !== undefined) template.category = category;
    if (content !== undefined) template.content = content;
    if (variables !== undefined) template.variables = variables;
    if (isShared !== undefined) template.isShared = isShared;

    await template.save();
    await simulateDelay(200);
    res.json(template);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/templates/:id — delete
router.delete('/:id', async (req, res, next) => {
  try {
    const template = await ResponseTemplate.findOneAndDelete({ id: req.params.id });
    if (!template) return res.status(404).json({ message: 'Template not found' });
    await simulateDelay(150);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
