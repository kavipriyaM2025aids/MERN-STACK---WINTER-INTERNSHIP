import api from "./api";

export const userService = {
  listUsers: async () => {
    const { data } = await api.get("/users");
    return data;
  },
  listDirectory: async () => {
    const { data } = await api.get("/users/directory");
    return data;
  },
  getUserById: async (id) => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },
  updateUserRoleStatus: async (id, payload) => {
    const { data } = await api.patch(`/users/${id}`, payload);
    return data;
  }
};
