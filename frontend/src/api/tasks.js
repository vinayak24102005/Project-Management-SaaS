import api from "./api";

export const getTasks = (pid) => api.get(`/task/${pid}/list?limit=100`);
export const createTask = (pid, data) => api.post(`/task/${pid}/create`, data);
export const updateTask = (pid, id, data) => api.patch(`/task/${pid}/${id}`, data);
export const setStatus = (pid, id, status) => api.patch(`/task/${pid}/${id}/status`, { status });
export const setAssignee = (pid, id, assignee) => api.patch(`/task/${pid}/${id}/assignee`, { assignee });
export const deleteTask = (pid, id) => api.delete(`/task/${pid}/${id}`);