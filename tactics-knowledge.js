const TACTIC_EXPLANATIONS = {
  // Financial/Prize Scams
  "lottery": {
    category: "Prize Scam",
    explanation: "Fraudsters claim you won a lottery you never entered to extract personal information or advance fees",
    realExample: "'You've won $1M in the UK National Lottery!' (when you never bought a ticket)",
    frequency: "High (24% of scam emails)",
    riskLevel: "HIGH"
  },
  "prize": {
    category: "Prize Scam",
    explanation: "False prize notifications designed to collect personal data or upfront fees",
    realExample: "'Claim your $50,000 prize now!' with urgency tactics",
    frequency: "Very High (31% of scam emails)",
    riskLevel: "HIGH"
  },
  "winner": {
    category: "Prize Scam",
    explanation: "Claims you've won a contest to create excitement and lower critical thinking",
    realExample: "'Congratulations! You're our random winner!'",
    frequency: "High (22% of scam emails)",
    riskLevel: "HIGH"
  },
  "cash": {
    category: "Financial Scam",
    explanation: "Direct money offers that are too good to be true",
    realExample: "'Receive $5,000 cash instantly!'",
    frequency: "Medium (18% of scam emails)",
    riskLevel: "HIGH"
  },
  "claim": {
    category: "Call-to-Action Manipulation",
    explanation: "Urgent action words designed to bypass rational decision-making",
    realExample: "'Claim your prize before midnight!'",
    frequency: "Very High (29% of scam emails)",
    riskLevel: "MEDIUM"
  },
  
  // Phishing Tactics
  "verify": {
    category: "Phishing",
    explanation: "Fake verification requests to steal login credentials",
    realExample: "'Verify your account or it will be closed'",
    frequency: "Extremely High (35% of phishing emails)",
    riskLevel: "HIGH"
  },
  "account": {
    category: "Phishing",
    explanation: "Account-related urgency to trick users into clicking malicious links",
    realExample: "'Your account has been compromised'",
    frequency: "Very High (40% of phishing emails)",
    riskLevel: "HIGH"
  },
  "suspend": {
    category: "Phishing",
    explanation: "False suspension threats to create panic",
    realExample: "'Account suspended due to suspicious activity'",
    frequency: "High (26% of phishing emails)",
    riskLevel: "HIGH"
  },
  "confirm": {
    category: "Phishing",
    explanation: "Requests confirmation to harvest credentials",
    realExample: "'Confirm your identity to restore access'",
    frequency: "High (23% of phishing emails)",
    riskLevel: "MEDIUM"
  },
  "bank": {
    category: "Phishing",
    explanation: "Bank impersonation to steal financial information",
    realExample: "'Your bank requires immediate verification'",
    frequency: "Very High (32% of phishing emails)",
    riskLevel: "HIGH"
  },
  "details": {
    category: "Information Harvesting",
    explanation: "Requests for personal details for identity theft",
    realExample: "'Update your personal details to continue'",
    frequency: "High (21% of phishing emails)",
    riskLevel: "MEDIUM"
  },
  
  // Urgency Tactics
  "urgent": {
    category: "Urgency Manipulation",
    explanation: "Creates artificial time pressure to bypass critical thinking",
    realExample: "'URGENT: Respond within 24 hours'",
    frequency: "Very High (33% of scam emails)",
    riskLevel: "MEDIUM"
  },
  "immediately": {
    category: "Urgency Manipulation",
    explanation: "Demands instant action to prevent rational analysis",
    realExample: "'Act immediately or lose access'",
    frequency: "High (27% of scam emails)",
    riskLevel: "MEDIUM"
  },
  "expire": {
    category: "Urgency Manipulation",
    explanation: "False expiration deadlines to force quick decisions",
    realExample: "'Your offer expires in 3 hours'",
    frequency: "Medium (19% of scam emails)",
    riskLevel: "MEDIUM"
  },
  "limited": {
    category: "Scarcity Manipulation",
    explanation: "Artificial scarcity to pressure decision-making",
    realExample: "'Limited time offer - only 3 spots left'",
    frequency: "High (25% of scam emails)",
    riskLevel: "LOW"
  },
  
  // Tech Support Scams
  "virus": {
    category: "Tech Support Scam",
    explanation: "False malware alerts to trick users into calling fake support",
    realExample: "'VIRUS DETECTED! Call this number immediately'",
    frequency: "High (28% of tech scam emails)",
    riskLevel: "HIGH"
  },
  "infected": {
    category: "Tech Support Scam",
    explanation: "Fake infection warnings to sell fake antivirus",
    realExample: "'Your computer is infected with 5 viruses'",
    frequency: "Medium (20% of tech scam emails)",
    riskLevel: "HIGH"
  },
  "microsoft": {
    category: "Brand Impersonation",
    explanation: "Impersonates Microsoft to gain trust and access",
    realExample: "'Microsoft Support: Security alert'",
    frequency: "High (24% of tech scam emails)",
    riskLevel: "HIGH"
  },
  
  // Cryptocurrency Scams
  "bitcoin": {
    category: "Cryptocurrency Scam",
    explanation: "Investment scams promising unrealistic crypto returns",
    realExample: "'Turn $500 into $50,000 with Bitcoin'",
    frequency: "Growing (15% of investment scams)",
    riskLevel: "HIGH"
  },
  "crypto": {
    category: "Cryptocurrency Scam",
    explanation: "General crypto investment fraud",
    realExample: "'Guaranteed 300% returns on crypto'",
    frequency: "Growing (18% of investment scams)",
    riskLevel: "HIGH"
  },
  
  // Package/Delivery Scams
  "package": {
    category: "Delivery Scam",
    explanation: "Fake delivery notifications to steal payment info",
    realExample: "'Package delivery failed - update payment'",
    frequency: "High (23% of phishing emails)",
    riskLevel: "MEDIUM"
  },
  "shipment": {
    category: "Delivery Scam",
    explanation: "Fake shipping alerts with malicious links",
    realExample: "'Your shipment is delayed - track here'",
    frequency: "Medium (17% of phishing emails)",
    riskLevel: "MEDIUM"
  },
  
  // Work-from-Home Scams
  "work": {
    category: "Employment Scam",
    explanation: "Fake job offers that require upfront fees",
    realExample: "'Work from home earning $5000/week'",
    frequency: "Medium (16% of scam emails)",
    riskLevel: "MEDIUM"
  },
  "earn": {
    category: "Employment Scam",
    explanation: "Unrealistic earning promises in fake jobs",
    realExample: "'Earn $500 daily from your phone'",
    frequency: "High (21% of scam emails)",
    riskLevel: "MEDIUM"
  }
};

// Get explanation for a word
function getTacticExplanation(word) {
  return TACTIC_EXPLANATIONS[word.toLowerCase()] || {
    category: "Unknown Pattern",
    explanation: "This word combination matches known spam patterns",
    realExample: "No specific example available",
    frequency: "Variable",
    riskLevel: "MEDIUM"
  };
}

// Make the function globally available
window.getTacticExplanation = getTacticExplanation;