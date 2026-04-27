const asyncHandler = require('express-async-handler');

// @desc  AI Chat endpoint
// @route POST /api/ai/chat
const chat = asyncHandler(async (req, res) => {
  const { message, context } = req.body;

  // Rule-based AI responses for demo (replace with OpenAI when key is configured)
  const response = generateAIResponse(message, context);

  res.json({ reply: response, timestamp: new Date() });
});

// @desc  AI field suggestions for petition type
// @route POST /api/ai/suggest-fields
const suggestFields = asyncHandler(async (req, res) => {
  const { petitionType } = req.body;

  const suggestions = {
    Visa: [
      'Ensure passport is valid for at least 6 months beyond your intended stay',
      'Include bank statements for the last 3 months',
      'Provide proof of accommodation in destination country',
      'Submit a detailed travel itinerary',
    ],
    Immigration: [
      'Include proof of sponsorship or employment offer',
      'Provide police clearance certificates from all countries lived in',
      'Medical examination results from approved physician',
      'Language proficiency test results if required',
    ],
    Asylum: [
      'Document specific incidents of persecution with dates and details',
      'Provide evidence supporting your fear of persecution',
      'Include witness statements or affidavits',
      'Submit any relevant news articles or country condition reports',
    ],
    'Work Permit': [
      'Attach your employment contract or job offer letter',
      'Include employer\'s business registration documents',
      'Provide proof of qualifications and work experience',
      'Submit a Labor Market Impact Assessment if required',
    ],
    Family: [
      'Include proof of relationship (marriage/birth certificates)',
      'Provide financial support documents',
      'Include sponsor\'s citizenship or permanent residency proof',
      'Medical examination for sponsored family member',
    ],
    Other: [
      'Clearly state the purpose and grounds for your petition',
      'Include all supporting documentation',
      'Ensure all documents are translated if not in English',
      'Provide notarized copies of important documents',
    ],
  };

  const tips = suggestions[petitionType] || suggestions['Other'];
  res.json({ suggestions: tips, petitionType });
});

const generateAIResponse = (message, context) => {
  const msg = message.toLowerCase();

  if (msg.includes('status') || msg.includes('petition')) {
    return 'Your petition status is updated in real-time. You can track all changes in the Timeline tab of your petition. If your petition is "In Review", an attorney has been assigned and is actively working on it.';
  }
  if (msg.includes('document') || msg.includes('upload') || msg.includes('file')) {
    return 'To upload documents, navigate to your petition and click the "Documents" tab. We accept PDF, DOC, DOCX, PNG, and JPG files up to 10MB. Ensure all documents are clear and legible. I recommend labeling files descriptively (e.g., "Passport_JohnDoe.pdf").';
  }
  if (msg.includes('visa')) {
    return 'For visa petitions, you typically need: a valid passport, completed application form, passport photos, financial proof, travel itinerary, and accommodation proof. Processing times vary by country — usually 2-8 weeks. Would you like specific guidance for a particular visa type?';
  }
  if (msg.includes('immigration')) {
    return 'Immigration petitions require extensive documentation. Key documents include: proof of identity, employment/sponsorship letters, police clearances, medical exams, and language test results. I recommend starting the process at least 6 months before your intended move date.';
  }
  if (msg.includes('attorney') || msg.includes('lawyer')) {
    return 'An attorney will be assigned to your petition once it moves to "In Review" status. Your attorney can review documents, update petition status, and communicate with you directly. You can also message your assigned attorney through this platform.';
  }
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    return 'Hello! I\'m PetitionAI Assistant 🤖. I can help you with petition filing guidance, document requirements, understanding your case status, and general immigration questions. What would you like help with today?';
  }
  if (msg.includes('how long') || msg.includes('timeline') || msg.includes('processing')) {
    return 'Processing times vary significantly by petition type and jurisdiction. Visa applications: 2-8 weeks. Work permits: 4-12 weeks. Immigration petitions: 3-18 months. Asylum claims: 6-24 months. These are estimates — your attorney can provide more precise timelines for your specific case.';
  }
  if (msg.includes('cost') || msg.includes('fee') || msg.includes('price')) {
    return 'Petition fees vary by type. Government filing fees are separate from our platform fees. For example, US visa fees range from $160-$500+. Please check the official government website for exact fees, as they change periodically. Our platform fee covers document management and attorney coordination.';
  }
  return 'Thank you for your question! For the most accurate guidance specific to your case, I recommend consulting with your assigned attorney. You can also check the official immigration authority website for your destination country. Is there anything specific about the petition process I can help clarify?';
};

module.exports = { chat, suggestFields };
