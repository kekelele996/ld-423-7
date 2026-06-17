import { create } from 'zustand';
import { Report } from '../types';
import { db } from '../utils/db';
import { useProjectStore } from './projectStore';

const demoReport: Report = {
  id: 'report-demo',
  projectId: 'project-demo',
  name: '表达量分析报告',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  description: '拖拽图表生成科研数据简报。',
  chartIds: ['chart-demo-yield'],
  layout: [{ chartId: 'chart-demo-yield', row: 0, col: 0, width: 2, height: 1 }],
  exportStatus: 'Draft',
};

interface ReportState {
  reports: Report[];
  activeReportId: string;
  loadReports: () => Promise<void>;
  saveReport: (report: Omit<Report, 'id' | 'projectId' | 'createdAt' | 'updatedAt'> & { id?: string; projectId?: string; createdAt?: string; updatedAt?: string }) => Promise<void>;
  setActiveReport: (reportId: string) => void;
  getProjectReports: (projectId: string) => Report[];
}

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [demoReport],
  activeReportId: demoReport.id,
  loadReports: async () => {
    const persisted = await db.reports.toArray();
    const defaultProjectId = useProjectStore.getState().projects[0]?.id ?? 'project-default';
    let needsUpdate = false;
    const migrated = persisted.map((r) => {
      if (!r.projectId) {
        needsUpdate = true;
        return { ...r, projectId: defaultProjectId };
      }
      return r;
    });
    if (needsUpdate) {
      for (const r of migrated) {
        await db.reports.put(r);
      }
    }
    const hasDemo = migrated.some((r) => r.id === demoReport.id);
    if (!hasDemo) {
      await db.reports.put(demoReport);
      migrated.push(demoReport);
    }
    const currentProjectId = useProjectStore.getState().currentProjectId;
    const projectReports = migrated.filter((r) => r.projectId === currentProjectId);
    set({
      reports: migrated,
      activeReportId: projectReports.length > 0 ? projectReports[0].id : (migrated[0]?.id ?? ''),
    });
  },
  saveReport: async (report) => {
    const currentProjectId = report.projectId ?? useProjectStore.getState().currentProjectId;
    const now = new Date().toISOString();
    const reportWithProject: Report = {
      ...report,
      id: report.id ?? `report-${Date.now()}`,
      projectId: currentProjectId,
      createdAt: report.createdAt ?? now,
      updatedAt: now,
    } as Report;
    await db.reports.put(reportWithProject);
    const exists = get().reports.some((candidate) => candidate.id === reportWithProject.id);
    set({
      reports: exists
        ? get().reports.map((candidate) => (candidate.id === reportWithProject.id ? reportWithProject : candidate))
        : [reportWithProject, ...get().reports],
      activeReportId: reportWithProject.id,
    });
  },
  setActiveReport: (reportId) => set({ activeReportId: reportId }),
  getProjectReports: (projectId) => get().reports.filter((r) => r.projectId === projectId),
}));
