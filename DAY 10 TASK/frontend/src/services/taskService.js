import api from "./api";

export const taskService = {
  listTasks: async (params = {}) => {
    const { data } = await api.get("/tasks", { params });
    return data;
  },
  listAssignedTasks: async (userId) => {
    const { data } = await api.get("/tasks/assigned", {
      params: userId ? { userId } : undefined
    });
    return data;
  },
  getTask: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },
  createTask: async (payload) => {
    const { data } = await api.post("/tasks", payload);
    return data;
  },
  updateTask: async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },
  assignTask: async (id, assignedTo) => {
    const { data } = await api.patch(`/tasks/${id}/assign`, { assignedTo });
    return data;
  },
  deleteTask: async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
  uploadAttachment: async (id, file) => {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await api.post(`/tasks/${id}/attachment`, fd);
    return data;
  },
  deleteAttachment: async (taskId, attachmentId) => {
    const { data } = await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
    return data;
  }
};
