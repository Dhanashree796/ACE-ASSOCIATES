import api from './api';

export const loginRequest = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data.user;
};

export const logoutRequest = async () => {
  await api.post('/auth/logout');
};

export const getMeRequest = async () => {
  const { data } = await api.get('/auth/me');
  return data.data.user;
};

export const refreshTokenRequest = async () => {
  const { data } = await api.post('/auth/refresh');
  return data.data.user;
};
