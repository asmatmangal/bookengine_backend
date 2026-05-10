/**
 * BookWise — Groq AI Proxy Server
 * Deploy on Render (free tier)
 * Groq API key stays here — NEVER in frontend code
 */

const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');

const app  = express();
const port = process.env.PORT || 3000;

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL    = 'llama-3.3-70b-versatile';

app.use(cors({ origin: '*', methods: ['POST', 'GET'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '20kb' }));

// Health check
app.get('/', (req, res) => {
  res.json({ status: '✅ BookWise Groq Proxy running', model: GROQ_MODEL });
});

// Main AI endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { system, messages, max_tokens, temperature } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY not set in environment variables' });
    }

    const groqMessages = system
      ? [{ role: 'system', content: system }, ...messages]
      : messages;

    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': 'Bearer ' + GROQ_API_KEY
      },
      body: JSON.stringify({
        model:       GROQ_MODEL,
        max_tokens:  max_tokens  || 1000,
        temperature: temperature || 0.7,
        messages:    groqMessages
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq error:', errText);
      return res.status(response.status).json({ error: 'Groq API error: ' + errText });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim() || '';
    res.json({ text });

  } catch (err) {
    console.error('Server error:', err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

app.listen(port, () => {
  console.log(`BookWise Groq Proxy running on port ${port}`);
});
