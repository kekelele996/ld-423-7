import { create } from 'zustand';
import { Project } from '../types';
import { db } from '../utils/db';

const defaultProject: Project = {
  id: 'project-default',
  name: '默认课题',
  description: '系统默认课题，用于存放未分类的数据',
  color: '#3b82f6',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const demoProject: Project = {
  id: 'project-demo',
  name: '细胞培养研究',
  description: '细胞培养条件优化与表达量分析',
  color: '#10b981',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

interface ProjectState {
  projects: Project[];
  currentProjectId: string;
  loadProjects: () => Promise<void>;
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProject: (project: Project) => Promise<void>;
  removeProject: (projectId: string) => Promise<void>;
  setCurrentProject: (projectId: string) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [defaultProject, demoProject],
  currentProjectId: demoProject.id,

  loadProjects: async () => {
    const persisted = await db.projects.toArray();
    if (persisted.length === 0) {
      await db.projects.put(defaultProject);
      await db.projects.put(demoProject);
      set({ projects: [defaultProject, demoProject], currentProjectId: demoProject.id });
      return;
    }
    const firstId = persisted[0].id;
    const lastUsedId = localStorage.getItem('currentProjectId');
    set({
      projects: persisted,
      currentProjectId: lastUsedId && persisted.some((p) => p.id === lastUsedId) ? lastUsedId : firstId,
    });
  },

  addProject: async (project) => {
    const newProject: Project = {
      ...project,
      id: `project-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.projects.put(newProject);
    set({ projects: [newProject, ...get().projects], currentProjectId: newProject.id });
    localStorage.setItem('currentProjectId', newProject.id);
  },

  updateProject: async (project) => {
    const updated = { ...project, updatedAt: new Date().toISOString() };
    await db.projects.put(updated);
    set({
      projects: get().projects.map((p) => (p.id === project.id ? updated : p)),
    });
  },

  removeProject: async (projectId) => {
    if (get().projects.length <= 1) return;
    await db.projects.delete(projectId);
    const remaining = get().projects.filter((p) => p.id !== projectId);
    const newCurrent = get().currentProjectId === projectId ? remaining[0].id : get().currentProjectId;
    set({ projects: remaining, currentProjectId: newCurrent });
    localStorage.setItem('currentProjectId', newCurrent);

    const datasets = await db.datasets.where('projectId').equals(projectId).toArray();
    const charts = await db.charts.where('projectId').equals(projectId).toArray();
    const reports = await db.reports.where('projectId').equals(projectId).toArray();

    for (const ds of datasets) await db.datasets.delete(ds.id);
    for (const ch of charts) await db.charts.delete(ch.id);
    for (const rp of reports) await db.reports.delete(rp.id);
  },

  setCurrentProject: (projectId) => {
    set({ currentProjectId: projectId });
    localStorage.setItem('currentProjectId', projectId);
  },
}));
