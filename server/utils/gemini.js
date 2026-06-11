const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
let model = null;

if (apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

async function generateAIResponse(prompt) {
  if (!model) {
    return {
      success: false,
      content: 'AI service is not configured. Please contact support.',
      error: 'GEMINI_API_KEY not set'
    };
  }

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      content: text
    };
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return {
      success: false,
      content: 'I ran into an issue processing your request. Please try again.',
      error: err.message
    };
  }
}

async function parseSearchWithAI(query) {
  if (!model) return null;

  const prompt = `You are a vehicle rental search parser. Convert the user's natural language query into a strict JSON object with these possible fields only: brand, vehicleType, fuelType, transmission, seats (number), minPrice (number), maxPrice (number), location (string). Use known brands: Toyota, Honda, Ford, BMW, Mercedes, Audi, Hyundai, Maruti, Mahindra, Tata, Kia, Volkswagen, Skoda, Nissan, Renault, MG, Jeep, Citroen. Use known vehicle types: Sedan, SUV, Hatchback, Truck, Van, Luxury, Sports, Convertible, MUV, Coupe. Use known fuel types: Petrol, Diesel, Electric, Hybrid, CNG. Use known transmissions: Automatic, Manual. If no value for a field, omit it. Return ONLY valid JSON, no markdown, no explanation.

User query: "${query}"`;

  try {
    const result = await model.generateContent(prompt);
    const text = (await result.response.text()).trim();
    const jsonText = text.replace(/^```json\s*/, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(jsonText);
    return parsed;
  } catch (err) {
    console.error('AI search parse error:', err.message);
    return null;
  }
}

module.exports = { generateAIResponse, parseSearchWithAI };
