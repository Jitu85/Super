const express = require('express');
const { dbAdapter } = require('../db/database');
const { optionalAuth } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * Live LLM Provider (Gemini or OpenAI-compatible) when API key is configured.
 * Returns null if no key is configured or on network/timeout failure so DB fallback runs seamlessly.
 */
async function queryLiveLlm(userMessage, context = {}) {
  const grade = context.grade || 3;
  const mode = context.mode || 'socratic';
  const systemPrompt = `You are Guru AI, a warm, encouraging academic tutor for Talent Hunt (CBSE, ICSE & State Boards Classes III-X, Vedic Mathematics, English Grammar, and Olympiads). The learner is in Class ${grade} (mode: ${mode}). Give clear, step-by-step explanations with examples and end with 1 short practice prompt. Keep answers concise and student-friendly.`;

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nStudent question: ${userMessage}` }] }]
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim()) {
          return {
            reply: text.trim(),
            source: 'gemini-live',
            follow_ups: ['Explain with another example', 'Give me a practice question', 'Show a Vedic shortcut']
          };
        }
      }
    } catch (err) {
      console.warn('Guru AI Gemini fallback:', err.message);
    } finally {
      clearTimeout(timer);
    }
  }

  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (openaiKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          max_tokens: 450
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text && text.trim()) {
          return {
            reply: text.trim(),
            source: 'openai-live',
            follow_ups: ['Explain with another example', 'Give me a practice question', 'Show a Vedic shortcut']
          };
        }
      }
    } catch (err) {
      console.warn('Guru AI OpenAI fallback:', err.message);
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}

/**
 * Curriculum & Question-Bank Backed Pedagogical Engine (Offline / DB Fallback)
 */
async function generateDatabasePedagogicalAnswer(userMessage, context = {}) {
  const query = (userMessage || '').trim().toLowerCase();
  const grade = parseInt(context.grade, 10) || 3;
  const mode = context.mode || 'socratic';

  // 1. Vedic Mathematics Queries
  if (query.includes('vedic') || query.includes('square') || query.includes('sutra') || query.includes('calculate fast') || mode === 'vedic') {
    if (query.includes('45') || query.includes('ending in 5') || query.includes('ekadhikena')) {
      return {
        reply: `⚡ **Guru AI's Vedic Insight (Ekadhikena Purvena)**:\n\nTo square any number ending in 5 in under 3 seconds:\n1. Separate the digits before 5 ($n$) and the 5.\n2. Multiply $n \\times (n + 1)$.\n3. Append **25** at the end!\n\n*Example*: For $45^2$: $4 \\times 5 = 20$ → **2,025**!\n\n💡 *Try this yourself*: What is $75^2$?`,
        follow_ups: ['How does 85 squared work?', 'What is Nikhilam sutra?', 'Show me 2-digit multiplication']
      };
    }
    if (query.includes('nikhilam') || query.includes('subtract') || query.includes('base 100')) {
      return {
        reply: `⚡ **Guru AI's Vedic Insight (Nikhilam Navatashcaramam Dashatah)**:\n\n*Rule*: "All from 9 and the last from 10."\n\nFor $1,000 - 364$: $9-3=6$, $9-6=3$, $10-4=6$ → **636** (no borrowing needed!).\n\n💡 Try calculating $1,000 - 728$ using this trick.`,
        follow_ups: ['What is Ekadhikena?', 'Explain 98 × 97 trick', 'Give me a practice problem']
      };
    }
    return {
      reply: `⚡ **Guru AI's Vedic Math Portal**:\n\nKey Sutras to master:\n1. **Ekadhikena Purvena**: Rapid squaring of numbers ending in 5 ($25^2 = 625$).\n2. **Nikhilam Navatashcaramam Dashatah**: Subtraction from powers of 10 without carries.\n3. **Urdhva-Tiryagbhyam**: Vertical & crosswise multiplication.\n\nWhich sutra would you like to practice?`,
      follow_ups: ['Show me Ekadhikena Purvena', 'Show me Nikhilam subtraction', 'Show me Urdhva-Tiryagbhyam']
    };
  }

  // 2. English Grammar Queries
  if (query.includes('grammar') || query.includes('noun') || query.includes('verb') || query.includes('tense') || query.includes('sentence') || mode === 'grammar') {
    if (query.includes('noun')) {
      return {
        reply: `📚 **Guru AI's Grammar Masterclass (Nouns)**:\n\nA **Noun** names a person, place, animal, or thing:\n1. **Proper Nouns**: *India*, *Abhijit*, *Ganges*\n2. **Common Nouns**: *city*, *boy*, *river*\n3. **Collective Nouns**: *a flock of birds*, *a bouquet of flowers*\n4. **Abstract Nouns**: *kindness*, *courage*, *honesty*\n\n💡 *Mini Challenge*: Which word is the Abstract Noun in "The brave soldier showed great courage"?`,
        follow_ups: ['Explain Collective Nouns', 'Adjective vs Adverb', 'Give me a grammar quiz question']
      };
    }
    if (query.includes('tense') || query.includes('past') || query.includes('present')) {
      return {
        reply: `📚 **Guru AI's Grammar Guide (Tenses)**:\n\n- **Simple Present**: Regular habits or universal truths (*"The sun rises in the east"*).\n- **Simple Past**: Completed past actions (*"They played chess yesterday"*).\n- **Present Continuous**: Action happening right now (*"I am studying Vedic mathematics"*).\n\n💡 *Hint for Class ${grade}*: Watch for clue words like *yesterday* (Past) vs *daily* (Present).`,
        follow_ups: ['Give me a past tense example', 'Explain Present Perfect tense', 'Test my grammar']
      };
    }
  }

  // 3. Search TalentHunt Curriculum Question Bank for matching concepts
  const stopWords = new Set(['what', 'how', 'why', 'when', 'where', 'explain', 'give', 'show', 'help', 'with', 'about', 'for', 'the', 'and', 'class', 'please', 'can', 'you', 'tell', 'example', 'question']);
  const keywords = query
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !stopWords.has(w))
    .slice(0, 3);

  if (keywords.length > 0) {
    try {
      const kw = `%${keywords[0]}%`;
      const matches = await dbAdapter.queryAll(
        `SELECT question_text, hint, explanation, section, subject_id
         FROM questions
         WHERE (olympiad_grade = ? OR subject_id LIKE ?)
           AND (LOWER(section) LIKE ? OR LOWER(question_text) LIKE ? OR LOWER(explanation) LIKE ?)
           AND explanation IS NOT NULL AND explanation != ''
         LIMIT 2`,
        [grade, `%-class${grade}`, kw, kw, kw]
      );
      if (matches && matches.length > 0) {
        const m = matches[0];
        const cleanQ = String(m.question_text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const cleanExp = String(m.explanation || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return {
          reply: `📘 **Guru AI • Class ${grade} Curriculum Match (${m.section || 'Practice Bank'})**:\n\n**Sample Question:** ${cleanQ}\n\n${m.hint ? `💡 **Hint:** ${m.hint}\n\n` : ''}✅ **Concept & Solution:** ${cleanExp}`,
          source: 'curriculum-db',
          follow_ups: ['Give me another example', `Show Class ${grade} Olympiad tips`, 'Explain a Vedic Math trick']
        };
      }
    } catch (dbErr) {
      console.warn('Guru AI DB lookup notice:', dbErr.message);
    }
  }

  // 4. Olympiad Strategy
  if (query.includes('olympiad') || query.includes('imo') || query.includes('ieo') || query.includes('logic') || query.includes('pattern')) {
    return {
      reply: `🏆 **Guru AI's Olympiad Strategy Room (Class ${grade})**:\n\n1. **Units Digit Elimination**: Multiply just the last digits first to eliminate wrong MCQ choices.\n2. **Pattern Differencing**: Check consecutive differences ($+2, +4, +6...$) and alternating positions.\n3. **Achievers Section (HOTS)**: Focus extra time on double-weightage questions.\n\nAsk me about any specific topic like *fractions*, *triangles*, *polynomials*, or *tenses*!`,
      follow_ups: ['Explain fractions with an example', 'Explain triangles', 'Show me a mental math trick']
    };
  }

  // 5. Socratic Default
  return {
    reply: `🌟 **Hello Champion Learner! I am Guru AI (Class ${grade} Companion).**\n\nAsk me about any topic from your **Talent Hunt** curriculum—I can pull worked examples directly from our Class III–X question bank, explain **English Grammar**, or teach **Vedic Math** shortcuts!\n\nTry asking:\n- *"Explain fractions"*\n- *"How do I square 45 mentally?"*\n- *"What are Collective Nouns?"*`,
    follow_ups: [
      'Show me a mental math trick',
      'Explain fractions with an example',
      'Give me an Olympiad tip',
      'What are Collective Nouns?'
    ]
  };
}

// 1. Interactive Tutor Chat Endpoint
router.post('/tutor', aiLimiter, optionalAuth, async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    if (message.length > 2000) {
      return res.status(400).json({ error: 'Message is too long. Please keep it under 2000 characters.' });
    }

    const liveResp = await queryLiveLlm(message, context);
    const response = liveResp || await generateDatabasePedagogicalAnswer(message, context);

    res.json({
      reply: response.reply,
      follow_ups: response.follow_ups,
      source: response.source || 'pedagogical-engine',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('AI Tutor error:', err);
    res.status(500).json({ error: 'AI Assistant temporarily unavailable' });
  }
});

module.exports = router;
