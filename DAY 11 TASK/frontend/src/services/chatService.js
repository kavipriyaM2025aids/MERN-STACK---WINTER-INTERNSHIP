import api from "./api";

export const chatService = {
  getMessages: async (recipientId = null) => {
    const { data } = await api.get("/chat/messages", {
      params: recipientId ? { recipientId } : undefined
    });
    return data;
  },
  sendMessage: async (payload) => {
    const { data } = await api.post("/chat/messages", payload);
    return data;
  },
  getActivityFeed: async () => {
    const { data } = await api.get("/activity");
    return data;
  }
};
