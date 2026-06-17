import { create } from 'zustand';
import { ChartConfig } from '../types';
import { sampleChart } from '../api/mockData';
import { db } from '../utils/db';
import { useProjectStore } from './projectStore';

interface ChartState {
  charts: ChartConfig[];
  selectedChartId: string;
  loadCharts: () => Promise<void>;
  saveChart: (chart: Omit<ChartConfig, 'id' | 'projectId'> & { id?: string; projectId?: string }) => Promise<void>;
  selectChart: (chartId: string) => void;
  removeChart: (chartId: string) => Promise<void>;
  getProjectCharts: (projectId: string) => ChartConfig[];
}

export const useChartStore = create<ChartState>((set, get) => ({
  charts: [sampleChart],
  selectedChartId: sampleChart.id,
  loadCharts: async () => {
    const persisted = await db.charts.toArray();
    const defaultProjectId = useProjectStore.getState().projects[0]?.id ?? 'project-default';
    let needsUpdate = false;
    const migrated = persisted.map((c) => {
      if (!c.projectId) {
        needsUpdate = true;
        return { ...c, projectId: defaultProjectId };
      }
      return c;
    });
    if (needsUpdate) {
      for (const c of migrated) {
        await db.charts.put(c);
      }
    }
    const hasDemo = migrated.some((c) => c.id === sampleChart.id);
    if (!hasDemo) {
      await db.charts.put(sampleChart);
      migrated.push(sampleChart as ChartConfig);
    }
    const currentProjectId = useProjectStore.getState().currentProjectId;
    const projectCharts = migrated.filter((c) => c.projectId === currentProjectId);
    set({
      charts: migrated,
      selectedChartId: projectCharts.length > 0 ? projectCharts[0].id : (migrated[0]?.id ?? ''),
    });
  },
  saveChart: async (chart) => {
    const currentProjectId = chart.projectId ?? useProjectStore.getState().currentProjectId;
    const chartWithProject: ChartConfig = {
      ...chart,
      id: chart.id ?? crypto.randomUUID(),
      projectId: currentProjectId,
    } as ChartConfig;
    await db.charts.put(chartWithProject);
    const existing = get().charts.some((candidate) => candidate.id === chartWithProject.id);
    set({
      charts: existing
        ? get().charts.map((candidate) => (candidate.id === chartWithProject.id ? chartWithProject : candidate))
        : [chartWithProject, ...get().charts],
      selectedChartId: chartWithProject.id,
    });
  },
  selectChart: (chartId) => set({ selectedChartId: chartId }),
  removeChart: async (chartId) => {
    await db.charts.delete(chartId);
    set({ charts: get().charts.filter((chart) => chart.id !== chartId) });
  },
  getProjectCharts: (projectId) => get().charts.filter((c) => c.projectId === projectId),
}));
