// Test script to verify content moderation
const testAnswer = "i dont know tbh i can call up ur mama and ask her what she said last night , rock your body come come on come on rock ur body , voo waaa waowowowowowo dingdong motehrcukere lesgoo show me how to lalala this land and cha cha cha ur class";

// Content moderation keywords
const INAPPROPRIATE_KEYWORDS = [
  'knife', 'kill', 'murder', 'violence', 'threat', 'harm', 'hurt', 'attack', 'weapon',
  'stab', 'shoot', 'fight', 'punch', 'hit', 'beat', 'slap', 'kick', 'throat', 'blood',
  'death', 'die', 'torture', 'abuse', 'assault', 'criminal', 'illegal', 'stupid', 'idiot',
  'hate', 'revenge', 'destroy', 'ruin', 'sabotage', 'mama', 'ur mama', 'your mama',
  'motherfucker', 'motherf', 'cukere', 'fuck', 'shit', 'damn', 'hell', 'bitch', 'asshole',
  'wtf', 'tbh', 'waaa', 'wowo', 'dingdong', 'ding dong', 'lalala', 'cha cha', 'voo',
  'rock your body', 'come come on', 'show me how', 'lesgoo', 'lets go'
];

// Additional patterns for nonsensical or inappropriate responses
const INAPPROPRIATE_PATTERNS = [
  /ur mama/gi,
  /your mama/gi,
  /motherf\w*/gi,
  /waaa+/gi,
  /wo+wo+/gi,
  /cha\s*cha/gi,
  /lalala/gi,
  /voo+/gi,
  /come\s+come\s+on/gi,
  /rock\s+ur?\s+body/gi,
  /show\s+me\s+how/gi,
  /i\s+don'?t\s+know/gi
];

// Check for inappropriate content
function detectInappropriateContent(answer) {
  const lowerAnswer = answer.toLowerCase();
  
  // Check keywords
  const hasKeywords = INAPPROPRIATE_KEYWORDS.some(keyword => lowerAnswer.includes(keyword));
  
  // Check patterns
  const hasPatterns = INAPPROPRIATE_PATTERNS.some(pattern => pattern.test(answer));
  
  // Check for nonsensical content
  const hasExcessiveNonsense = /(\w{1,3}\s+){8,}/.test(answer) || 
                              /[a-z]{15,}/.test(lowerAnswer) || 
                              /(wa+|wo+|cha+|la+|vo+){3,}/gi.test(answer);
  
  return hasKeywords || hasPatterns || hasExcessiveNonsense;
}

console.log('Testing answer:', testAnswer);
console.log('\n--- Keyword Detection ---');
const lowerAnswer = testAnswer.toLowerCase();
const foundKeywords = INAPPROPRIATE_KEYWORDS.filter(keyword => lowerAnswer.includes(keyword));
console.log('Found keywords:', foundKeywords);

console.log('\n--- Pattern Detection ---');
const foundPatterns = INAPPROPRIATE_PATTERNS.filter(pattern => pattern.test(testAnswer));
console.log('Matched patterns:', foundPatterns.map(p => p.toString()));

console.log('\n--- Nonsense Detection ---');
const hasExcessiveNonsense = /(\w{1,3}\s+){8,}/.test(testAnswer) || 
                            /[a-z]{15,}/.test(lowerAnswer) || 
                            /(wa+|wo+|cha+|la+|vo+){3,}/gi.test(testAnswer);
console.log('Has excessive nonsense:', hasExcessiveNonsense);

console.log('\n--- Final Result ---');
const isInappropriate = detectInappropriateContent(testAnswer);
console.log('Should be flagged as inappropriate:', isInappropriate);

if (isInappropriate) {
  console.log('✅ PASS: Content properly detected as inappropriate');
} else {
  console.log('❌ FAIL: Content was not detected as inappropriate');
}
