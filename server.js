/**
 * BookWise — Anthropic Claude Proxy
 * Deploy on Render (free tier)
 * API key stays here — never exposed to browser
 */
const express   = require('express');
const cors      = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app       = express();
const port      = process.env.PORT || 3000;
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(cors({ origin: '*', methods: ['POST', 'GET'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/', (req, res) => res.json({ status: '✅ BookWise AI Proxy running' }));

// Main AI endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { system, messages, max_tokens } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0)
      return res.status(400).json({ error: 'messages array required' });

    const response = await anthropic.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: max_tokens || 1000,
      system:     system || 'You are a helpful book recommendation assistant.',
      messages
    });

    const text = response.content?.[0]?.text || '';
    res.json({ text });
  } catch (err) {
    console.error('Claude error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`BookWise AI Proxy on port ${port}`));
