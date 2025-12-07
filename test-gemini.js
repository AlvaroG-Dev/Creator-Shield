// Test script to verify Gemini API key
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Read .env.local manually
function loadEnv() {
    try {
        const envPath = path.join(__dirname, '.env.local');
        const envContent = fs.readFileSync(envPath, 'utf8');
        const lines = envContent.split('\n');

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#')) {
                const [key, ...valueParts] = trimmed.split('=');
                if (key && valueParts.length > 0) {
                    process.env[key.trim()] = valueParts.join('=').trim();
                }
            }
        }
    } catch (error) {
        console.error('Error reading .env.local:', error.message);
    }
}

loadEnv();

async function testApiKey() {
    const apiKey = process.env.GEMINI_API_KEY;

    console.log('🔑 Testing Gemini API Key...');
    console.log('API Key exists:', !!apiKey);
    console.log('API Key length:', apiKey?.length || 0);
    console.log('API Key preview:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT FOUND');

    if (!apiKey) {
        console.error('❌ GEMINI_API_KEY not found in environment variables!');
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        console.log('\n📡 Testing API connection...');
        const result = await model.generateContent(['Say "API key is working!"']);
        const response = await result.response;
        const text = response.text();

        console.log('✅ SUCCESS! Response:', text);
        console.log('\n✨ Your Gemini API key is working correctly!');
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error('\nFull error:', error);
    }
}

testApiKey();
