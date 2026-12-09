import axiosClient from './axiosClient';

export const boardApi = {
  getBoards: () => axiosClient.get('/boards'),
  getBoardById: (id) => axiosClient.get(`/boards/${id}`),
  createBoard: (data) => axiosClient.post('/boards', data),
  updateBoard: (id, data) => axiosClient.put(`/boards/${id}`, data),
  deleteBoard: (id) => axiosClient.delete(`/boards/${id}`),
};
