import { create } from 'zustand';
import {
  getProjectsAPI, createProjectAPI, getProjectAPI,
  updateProjectAPI, deleteProjectAPI, inviteMemberAPI, removeMemberAPI
} from '../api/api';
import {
  getTasksAPI, createTaskAPI, updateTaskAPI, deleteTaskAPI
} from '../api/api';

const useProjectStore = create((set, get) => ({
  projects: [],
  currentProject: null,
  tasks: [],
  loading: false,

  // ---- PROJECTS ----
  fetchProjects: async () => {
    set({ loading: true });
    const res = await getProjectsAPI();
    set({ projects: res.data, loading: false });
  },

  createProject: async (data) => {
    const res = await createProjectAPI(data);
    set((s) => ({ projects: [res.data, ...s.projects] }));
    return res.data;
  },

  fetchProject: async (id) => {
    set({ loading: true });
    const res = await getProjectAPI(id);
    set({ currentProject: res.data, loading: false });
    return res.data;
  },

  updateProject: async (id, data) => {
    const res = await updateProjectAPI(id, data);
    set((s) => ({
      projects: s.projects.map((p) => p._id === id ? res.data : p),
      currentProject: res.data,
    }));
    return res.data;
  },

  deleteProject: async (id) => {
    await deleteProjectAPI(id);
    set((s) => ({ projects: s.projects.filter((p) => p._id !== id), currentProject: null }));
  },

  inviteMember: async (id, email) => {
    const res = await inviteMemberAPI(id, email);
    set({ currentProject: res.data });
    return res.data;
  },

  removeMember: async (id, userId) => {
    const res = await removeMemberAPI(id, userId);
    set({ currentProject: res.data });
  },

  // ---- TASKS ----
  fetchTasks: async (projectId) => {
    const res = await getTasksAPI(projectId);
    set({ tasks: res.data });
  },

  createTask: async (data) => {
    const res = await createTaskAPI(data);
    // Don't add to state here — socket 'task_created' event handles it
    // This prevents the duplicate task bug (API + socket both adding the same task)
    return res.data;
  },

  updateTask: async (id, data) => {
    const res = await updateTaskAPI(id, data);
    set((s) => ({ tasks: s.tasks.map((t) => t._id === id ? res.data : t) }));
    return res.data;
  },

  deleteTask: async (id) => {
    await deleteTaskAPI(id);
    set((s) => ({ tasks: s.tasks.filter((t) => t._id !== id) }));
  },

  // Socket real-time handlers
  onTaskCreated: (task) => set((s) => ({ tasks: [task, ...s.tasks.filter(t => t._id !== task._id)] })),
  onTaskUpdated: (task) => set((s) => ({ tasks: s.tasks.map((t) => t._id === task._id ? task : t) })),
  onTaskDeleted: ({ taskId }) => set((s) => ({ tasks: s.tasks.filter((t) => t._id !== taskId) })),

  clearProject: () => set({ currentProject: null, tasks: [] }),
}));

export default useProjectStore;
