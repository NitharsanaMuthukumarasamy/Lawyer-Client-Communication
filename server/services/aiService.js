/**
 * AI Service for Lawyer-Client Communication Platform
 * Supports Google Gemini API (or any standard LLM endpoint)
 * Provides robust, clearly-labelled Demo Mode fallback when no API key is provided
 */

const https = require('https');

// Helper to make an HTTPS request for Gemini API
const callGeminiAPI = (apiKey, prompt, systemInstruction = '') => {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const requestBody = JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      systemInstruction: systemInstruction ? {
        parts: [{ text: systemInstruction }]
      } : undefined,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1000,
      }
    });

    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestBody)
      },
      timeout: 15000
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const parsed = JSON.parse(data);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              resolve(text);
            } else {
              reject(new Error('Invalid response structure from Gemini API'));
            }
          } catch (e) {
            reject(e);
          }
        } else {
          reject(new Error(`Gemini API returned status ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini API call timed out'));
    });

    req.write(requestBody);
    req.end();
  });
};

/**
 * Handle AI legal assistant chat
 */
const generateChatResponse = async ({ message, history = [], complaintContext = null }) => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

  // System instruction defining legal boundary & assistant persona
  const systemPrompt = `You are JurisLink AI, an intelligent legal assistance triage bot.
IMPORTANT LEGAL DISCLAIMER & CONSTRAINTS:
1. You provide general informational guidance and lawyer matching assistance only.
2. You DO NOT provide formal legal representation, promise case outcomes, or provide binding legal decisions.
3. If the user describes a problem, identify potential legal categories (e.g., Family Law, Property Disputes, Criminal Law, Civil Disputes, Consumer Complaints, Employment Law, Business and Contract Law, Cybercrime).
4. Ask 1-2 focused clarifying questions to help pinpoint jurisdiction, dates, or documentation needed.
5. Advise the user to submit a formal complaint on the platform to receive verified lawyer proposals.
Keep answers concise, professional, empathetic, and structured with bullet points.`;

  if (apiKey && apiKey !== 'demo' && !apiKey.startsWith('demo_')) {
    try {
      const prompt = `Conversation history:
${history.map(m => `${m.sender}: ${m.text}`).slice(-6).join('\n')}

Client: ${message}

${complaintContext ? `Client is referencing complaint titled "${complaintContext.title}" (Category: ${complaintContext.legalCategory}, Urgency: ${complaintContext.urgency}).` : ''}

Respond following your system constraints.`;

      const responseText = await callGeminiAPI(apiKey, prompt, systemPrompt);
      return {
        reply: responseText,
        isDemoMode: false,
        source: 'Google Gemini AI',
      };
    } catch (err) {
      console.warn('Real AI API failed, falling back to demo mode:', err.message);
    }
  }

  // --- DEMO MODE (Explicitly labelled fallback) ---
  const lowerMsg = (message || '').toLowerCase();
  let suggestedCategory = 'Civil Disputes';
  let clarifyingQuestions = [];
  let advice = '';

  if (lowerMsg.includes('property') || lowerMsg.includes('tenant') || lowerMsg.includes('land') || lowerMsg.includes('rent') || lowerMsg.includes('lease')) {
    suggestedCategory = 'Property Disputes';
    clarifyingQuestions = [
      'Do you have a written lease, title deed, or registered agreement in place?',
      'Has any formal notice or eviction letter already been issued?'
    ];
    advice = 'Property matters require reviewing ownership documents and local tenancy regulations. You should prepare your sale deed, lease agreement, and any written correspondence.';
  } else if (lowerMsg.includes('divorce') || lowerMsg.includes('custody') || lowerMsg.includes('marriage') || lowerMsg.includes('maintenance') || lowerMsg.includes('family')) {
    suggestedCategory = 'Family Law';
    clarifyingQuestions = [
      'Are there minor children involved, or matters regarding custody and support?',
      'Have both parties considered or undergone formal mediation?'
    ];
    advice = 'Family law disputes can be addressed either through mutual settlement or formal court proceedings. Prioritize documenting financial declarations and child welfare considerations.';
  } else if (lowerMsg.includes('fir') || lowerMsg.includes('police') || lowerMsg.includes('arrest') || lowerMsg.includes('bail') || lowerMsg.includes('criminal') || lowerMsg.includes('assault')) {
    suggestedCategory = 'Criminal Law';
    clarifyingQuestions = [
      'Has a formal First Information Report (FIR) or police complaint been lodged?',
      'Is there an immediate apprehension of arrest requiring anticipatory bail?'
    ];
    advice = 'Criminal matters often carry urgent deadlines. Immediate access to a criminal defense attorney is recommended to protect your rights during investigation.';
  } else if (lowerMsg.includes('cyber') || lowerMsg.includes('fraud') || lowerMsg.includes('hack') || lowerMsg.includes('online scam') || lowerMsg.includes('phishing') || lowerMsg.includes('data')) {
    suggestedCategory = 'Cybercrime';
    clarifyingQuestions = [
      'Was financial loss incurred through unauthorized online transactions?',
      'Have you preserved digital evidence such as transaction IDs, screenshots, and server logs?'
    ];
    advice = 'Cybercrime cases benefit from prompt filing with the Cyber Crime Cell and notifying relevant banks or platforms within the golden hour.';
  } else if (lowerMsg.includes('job') || lowerMsg.includes('salary') || lowerMsg.includes('employer') || lowerMsg.includes('fired') || lowerMsg.includes('termination') || lowerMsg.includes('workplace')) {
    suggestedCategory = 'Employment Law';
    clarifyingQuestions = [
      'Does your employment contract define the notice period and termination clauses?',
      'Were statutory dues or severance compensation withheld?'
    ];
    advice = 'Employment disputes revolve around the terms of your appointment letter, company HR policies, and statutory labor protections.';
  } else if (lowerMsg.includes('defective') || lowerMsg.includes('refund') || lowerMsg.includes('seller') || lowerMsg.includes('warranty') || lowerMsg.includes('service')) {
    suggestedCategory = 'Consumer Complaints';
    clarifyingQuestions = [
      'Do you have tax invoices, receipts, and warranty cards for the product or service?',
      'Have you sent a formal notice or grievance ticket to customer support?'
    ];
    advice = 'Consumer Protection laws allow filing claims before the District Consumer Disputes Redressal Commission for deficiency of service or unfair trade practices.';
  } else {
    clarifyingQuestions = [
      'What is the approximate date or timeframe when this incident occurred?',
      'What specific outcome or legal relief are you looking to achieve?'
    ];
    advice = 'To obtain specific legal strategy, submitting a detailed complaint on JurisLink will allow verified lawyers in your jurisdiction to review your case.';
  }

  const demoResponse = `[DEMO MODE: Rule-Based Simulation | Configure GEMINI_API_KEY in server/.env for live LLM]

Thank you for explaining your situation. Based on the details provided:

📌 **Suggested Legal Category:** ${suggestedCategory}

🔍 **Clarifying Questions to Consider:**
${clarifyingQuestions.map((q, idx) => `${idx + 1}. ${q}`).join('\n')}

💡 **Preliminary Assessment:**
${advice}

⚖️ **Next Steps:**
1. Navigate to **"Submit Complaint"** in your client dashboard.
2. Select **"${suggestedCategory}"** and attach relevant invoices, agreements, or notices.
3. Once submitted, verified advocates in your area will evaluate your matter and respond directly.
4. You can then use our **AI Lawyer Comparison Tool** to compare proposals and schedule a consultation.

*Disclaimer: This information is for informational guidance only and does not constitute formal legal representation or advice.*`;

  return {
    reply: demoResponse,
    isDemoMode: true,
    suggestedCategory,
    source: 'JurisLink Rule-Based Engine (Demo Mode)',
  };
};

/**
 * Compare lawyers who accepted a specific complaint
 * Grounded STRICTLY on database records
 */
const compareAcceptedLawyers = async ({ complaint, acceptedLawyers }) => {
  if (!acceptedLawyers || acceptedLawyers.length === 0) {
    return {
      success: false,
      message: 'No lawyers have accepted this complaint yet. Comparison requires at least one accepted lawyer.',
      comparison: null,
    };
  }

  // Build grounded structured comparison data
  const comparisonData = acceptedLawyers.map((lawyer) => {
    const isSpecializationExactMatch =
      lawyer.specialization?.toLowerCase() === complaint.legalCategory?.toLowerCase();

    const isLocationMatch =
      lawyer.location?.city?.toLowerCase() === complaint.city?.toLowerCase() ||
      lawyer.location?.state?.toLowerCase() === complaint.state?.toLowerCase();

    // Calculate score for ranking
    let score = 0;
    if (isSpecializationExactMatch) score += 40;
    score += Math.min(lawyer.yearsOfExperience * 2.5, 30); // up to 30 pts
    if (isLocationMatch) score += 15;
    if (lawyer.verificationStatus === 'approved') score += 15;

    return {
      lawyerId: lawyer._id,
      name: lawyer.user?.name || 'Advocate',
      email: lawyer.user?.email,
      phone: lawyer.user?.phone,
      barRegistrationNumber: lawyer.barRegistrationNumber,
      specialization: lawyer.specialization,
      isSpecializationExactMatch,
      yearsOfExperience: lawyer.yearsOfExperience,
      consultationFee: lawyer.consultationFee,
      location: `${lawyer.location?.city || ''}, ${lawyer.location?.state || ''}`,
      isLocationMatch,
      verificationStatus: lawyer.verificationStatus,
      bio: lawyer.bio,
      score,
      availableSlotsCount: lawyer.availableSlotsCount || 0,
    };
  });

  // Sort descending by score
  comparisonData.sort((a, b) => b.score - a.score);

  const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

  if (apiKey && apiKey !== 'demo' && !apiKey.startsWith('demo_')) {
    try {
      const prompt = `Compare these ${acceptedLawyers.length} legal practitioners who have accepted Complaint "${complaint.title}" (Category: ${complaint.legalCategory}, Location: ${complaint.city}, ${complaint.state}, Urgency: ${complaint.urgency}).

DO NOT INVENT ANY INFORMATION, SUCCESS RATES, WIN PERCENTAGES, OR EXPERIENCE. Use strictly the provided profiles:
${JSON.stringify(comparisonData, null, 2)}

Provide:
1. An objective comparison breakdown highlighting:
   - Specialization match to the complaint category
   - Experience in years
   - Disclosed consultation fee affordability
   - Location convenience
2. A balanced shortlist summary explaining the distinct strengths of each candidate.
3. Clear guidance on how the client can select their preferred lawyer and book an appointment slot.
Include a standard legal disclaimer that this comparison is an informational matching aid.`;

      const aiText = await callGeminiAPI(apiKey, prompt);

      return {
        success: true,
        isDemoMode: false,
        source: 'Google Gemini AI',
        analysis: aiText,
        shortlist: comparisonData,
      };
    } catch (err) {
      console.warn('Real AI comparison failed, falling back to demo mode:', err.message);
    }
  }

  // --- DEMO MODE COMPARISON (Strictly grounded on DB attributes) ---
  const topLawyer = comparisonData[0];
  const lowestFeeLawyer = [...comparisonData].sort((a, b) => a.consultationFee - b.consultationFee)[0];
  const mostExperiencedLawyer = [...comparisonData].sort((a, b) => b.yearsOfExperience - a.yearsOfExperience)[0];

  const analysisMarkdown = `[DEMO MODE: Database Grounded Analysis | Configure GEMINI_API_KEY for live LLM]

### ⚖️ AI Lawyer Comparison for Complaint: "${complaint.title}"
**Category:** ${complaint.legalCategory} | **Location:** ${complaint.city}, ${complaint.state} | **Urgency:** ${complaint.urgency.toUpperCase()}

We evaluated **${comparisonData.length} legal professional(s)** who accepted your case based strictly on verified Bar registration details, demonstrated specialization, consultation fees, and jurisdictional proximity.

---

#### 🏆 Summary of Candidates:
${comparisonData.map((l, i) => `
**${i + 1}. ${l.name}**
- **Specialization:** ${l.specialization} ${l.isSpecializationExactMatch ? '✅ (Direct Category Match)' : '⚠️ (Related Field)'}
- **Experience:** ${l.yearsOfExperience} years in practice
- **Consultation Fee:** ₹${l.consultationFee.toLocaleString('en-IN')}
- **Location:** ${l.location} ${l.isLocationMatch ? '📍 (Local Jurisdiction)' : '🌐 (Remote / Out of City)'}
- **Verification Status:** ${l.verificationStatus === 'approved' ? '🛡️ Bar Verified' : '⏳ Pending Verification'}
- **Profile Overview:** "${l.bio ? l.bio.substring(0, 140) + '...' : 'Practicing advocate.'}"
`).join('\n')}

---

#### 🔍 Key Takeaways:
- **Best Overall Fit:** **${topLawyer.name}** offers the strongest combination of specialization relevance (${topLawyer.specialization}), ${topLawyer.yearsOfExperience} years of experience, and jurisdictional suitability.
- **Most Experienced:** **${mostExperiencedLawyer.name}** brings **${mostExperiencedLawyer.yearsOfExperience} years** of active practice.
- **Most Affordable:** **${lowestFeeLawyer.name}** offers the most economical consultation rate at **₹${lowestFeeLawyer.consultationFee.toLocaleString('en-IN')}**.

---

#### 📌 Recommended Next Steps:
1. Click **"Select Lawyer"** on your preferred practitioner below.
2. Review their published consultation slots and reserve a convenient date & time.
3. Upload any additional case documents so the advocate can prepare before the consultation.

*Note: JurisLink provides comparison metrics based strictly on lawyer-disclosed credentials and does not guarantee legal outcomes. Final lawyer selection remains entirely at the client's discretion.*`;

  return {
    success: true,
    isDemoMode: true,
    source: 'JurisLink Rule-Based Comparison Engine (Demo Mode)',
    analysis: analysisMarkdown,
    shortlist: comparisonData,
  };
};

module.exports = {
  generateChatResponse,
  compareAcceptedLawyers,
};
