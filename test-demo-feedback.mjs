// Quick test to call the demo feedback function directly
import { generateDemoFeedback } from './src/lib/demo-feedback.js';

const testAnswer = "i dont know tbh i can call up ur mama and ask her what she said last night , rock your body come come on come on rock ur body , voo waaa waowowowowowo dingdong motehrcukere lesgoo show me how to lalala this land and cha cha cha ur class";

const result = generateDemoFeedback(
  "Explain the difference between synchronous and asynchronous programming.",
  testAnswer,
  "technical"
);

console.log('Demo feedback result:');
console.log(JSON.stringify(result, null, 2));
