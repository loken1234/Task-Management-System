import { create } from 'zustand';
import { loginAPI, registerAPI, getMeAPI, updateProfileAPI } from '../api/api';
import socket from '../socket';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
  initialized: false,

  register: async (data) => {
    set({ loading: true });
    const res = await registerAPI(data);
    const { token, ...user } = res.data;
    localStorage.setItem('token', token);
    socket.connect();
    socket.emit('join_user', user._id);
    set({ user, token, loading: false });
  },

  login: async (data) => {
    set({ loading: true });
    const res = await loginAPI(data);
    const { token, ...user } = res.data;
    localStorage.setItem('token', token);
    socket.connect();
    socket.emit('join_user', user._id);
    set({ user, token, loading: false });
  },

  fetchMe: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { set({ initialized: true }); return; }
      const res = await getMeAPI();
      socket.connect();
      socket.emit('join_user', res.data._id);
      set({ user: res.data, token, initialized: true });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, token: null, initialized: true });
    }
  },

  updateProfile: async (formData) => {
    const res = await updateProfileAPI(formData);
    set({ user: res.data });
    return res.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    socket.disconnect();
    set({ user: null, token: null });
  },
}));

export default useAuthStore;
