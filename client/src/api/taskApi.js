import axiosClient from './axiosClient';

export const taskApi = {
  createTask: (data) => axiosClient.post('/tasks', data),
  updateTask: (id, data) => axiosClient.put(`/tasks/${id}`, data),
  moveTask: (id, data) => axiosClient.patch(`/tasks/${id}/move`, data),
  deleteTask: (id) => axiosClient.delete(`/tasks/${id}`),
};
