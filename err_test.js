const fs = require('fs');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function run() {
  try {
    await genAI.getGenerativeModel({ model: 'gemini-2.0-flash' }).generateContent('hi');
    console.log("SUCCESS");
  } catch(e) {
    fs.writeFileSync('./err_log.txt', e.stack + "\n\n" + JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
    console.log("Wrote to err_log.txt");
  }
}
run();
