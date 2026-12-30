import api from "./api";

export const getProjects = (wid) => api.get(`/project/listProjects/${wid}`);
export const getProject = (wid, id) => api.get(`/project/getProject/${wid}/${id}`);
export const createProject = (wid, data) => api.post(`/project/createProject/${wid}`, data);
export const updateProject = (wid, id, data) => api.put(`/project/updateProject/${wid}/${id}`, data);
export const archiveProject = (wid, id) => api.put(`/project/archiveProject/${wid}/${id}`);