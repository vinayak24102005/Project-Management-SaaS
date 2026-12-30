import api from './api';

export const getWorkspaces = () => api.get("/workspace/listworkspace");
export const createWorkspace = (data) => api.post("/workspace/createworkspace", data);
export const updateWorkspace = (id, data) => api.put(`/workspace/updateworkspace/${id}`, data);
export const deleteWorkspace = (id) => api.delete(`/workspace/deleteworkspace/${id}`);

export const getWorkspace = (id) => api.get(`/workspace/getworkspace/${id}`);
export const getMembers = (id) => api.get(`/workspace/listmembers/${id}`);
export const addMember = (id, data) => api.post(`/workspace/addmember/${id}`, data);
export const changeRole = (id, memberId, role) =>
  api.put(`/workspace/changememberrole/${id}/${memberId}`, { role });
export const removeMember = (id, memberId) =>
  api.delete(`/workspace/removemember/${id}/${memberId}`);