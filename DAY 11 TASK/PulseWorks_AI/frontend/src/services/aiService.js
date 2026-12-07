import api from "./api";

export const aiService = {
  summarizeTask: async (payload) => {
    const { data } = await api.post("/ai/summarize", payload);
    return data;
  },
  askTaskDocuments: async (payload) => {
    const { data } = await api.post("/ai/ask", payload);
    return data;
  }
};
