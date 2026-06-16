const asyncHandler = require('express-async-handler');
const Campaign     = require('../models/Campaign');

// @desc   AI Volunteer Matcher
// @route  POST /api/ai/match
// @access Private
exports.matchVolunteer = asyncHandler(async (req, res) => {
  const { skills = [], interests = [], availability = [] } = req.body;

  // Fetch active campaigns from DB
  const campaigns = await Campaign.find({ status: 'active' })
    .select('title description domain location requiredSkills tags')
    .limit(30);

  const campaignList = campaigns.map(c => ({
    id: c._id,
    title: c.title,
    description: c.description,
    domain: c.domain,
    location: c.location,
    requiredSkills: c.requiredSkills,
  }));

  const prompt = `You are a volunteer coordinator for GreenRoots, an Indian NGO.
A volunteer has:
- Skills: ${skills.join(', ') || 'not specified'}
- Interests: ${interests.join(', ') || 'not specified'}
- Availability: ${availability.join(', ') || 'not specified'}

Active campaigns:
${JSON.stringify(campaignList, null, 2)}

Return ONLY a valid JSON array (no markdown, no preamble) of the top 4 best-matched campaigns.
Each object must have:
{
  "id": "<campaign _id from the list>",
  "title": "<campaign title>",
  "matchScore": <integer 60-99>,
  "matchLevel": "high" or "medium",
  "reason": "<one sentence why this is a good match>",
  "suggestedRole": "<a specific volunteer role e.g. Workshop Facilitator>"
}
Order by matchScore descending. If fewer than 4 campaigns exist, return all.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    res.status(502); throw new Error('AI service unavailable');
  }

  const aiData  = await response.json();
  const rawText = aiData.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const cleaned = rawText.replace(/```json|```/g, '').trim();
  const matches = JSON.parse(cleaned);

  res.json({ success: true, data: matches });
});

// @desc   AI Generate campaign description
// @route  POST /api/ai/campaign-description
// @access Admin
exports.generateCampaignDescription = asyncHandler(async (req, res) => {
  const { title, domain, location, requiredSkills } = req.body;

  const prompt = `Write a compelling, 3-sentence campaign description for an Indian NGO called GreenRoots.
Campaign: "${title}" | Domain: ${domain} | Location: ${location} | Skills needed: ${requiredSkills?.join(', ')}.
Return ONLY the description text, no quotes, no preamble.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const aiData    = await response.json();
  const description = aiData.content[0]?.text?.trim() || '';
  res.json({ success: true, data: { description } });
});
