import API from './api';

export const chatbotService = {
  // Send prompt to Gemini API backend route
  sendQuery: async (prompt) => {
    const response = await API.post('/chatbot/query', { prompt });
    return response.data;
  }
};
