import api from "./api";

export const getComments = (taskId) => api.get(`/collaboration/tasks/${taskId}/comments`);
export const addComment = (taskId, body) =>
  api.post(`/collaboration/tasks/${taskId}/comments`, { body });
export const editComment = (id, body) => api.put(`/collaboration/comments/${id}`, { body });
export const deleteComment = (id) => api.delete(`/collaboration/comments/${id}`);