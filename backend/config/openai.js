const OpenAI = require('openai');

let openaiClient = null;

const initializeOpenAI = () => {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-proj-your-key-here') {
        console.warn('⚠️  OpenAI API key not configured. AI features will use fallback responses.');
        return null;
    }

    try {
        openaiClient = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
        console.log('✅ OpenAI initialized successfully');
        return openaiClient;
    } catch (error) {
        console.error('❌ OpenAI initialization error:', error.message);
        return null;
    }
};

const getOpenAIClient = () => {
    if (!openaiClient) {
        openaiClient = initializeOpenAI();
    }
    return openaiClient;
};

module.exports = { initializeOpenAI, getOpenAIClient };
