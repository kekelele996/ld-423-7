import { create } from 'zustand';
import { Dataset } from '../types';
import { sampleDataset } from '../api/mockData';
import { db } from '../utils/db';
import { useProjectStore } from './projectStore';

interface DatasetState {
  datasets: Dataset[];
  selectedDatasetId: string;
  loadDatasets: () => Promise<void>;
  addDataset: (dataset: Omit<Dataset, 'id' | 'projectId' | 'importedAt' | 'rowCount' | 'columnCount'> & { projectId?: string }) => Promise<void>;
  selectDataset: (datasetId: string) => void;
  updateColumnType: (datasetId: string, columnName: string, type: Dataset['columns'][number]['type']) => Promise<void>;
  getProjectDatasets: (projectId: string) => Dataset[];
}

export const useDatasetStore = create<DatasetState>((set, get) => ({
  datasets: [sampleDataset],
  selectedDatasetId: sampleDataset.id,
  loadDatasets: async () => {
    const persisted = await db.datasets.toArray();
    const defaultProjectId = useProjectStore.getState().projects[0]?.id ?? 'project-default';
    let needsUpdate = false;
    const migrated = persisted.map((d) => {
      if (!d.projectId) {
        needsUpdate = true;
        return { ...d, projectId: defaultProjectId };
      }
      return d;
    });
    if (needsUpdate) {
      for (const d of migrated) {
        await db.datasets.put(d);
      }
    }
    const hasDemo = migrated.some((d) => d.id === sampleDataset.id);
    if (!hasDemo) {
      await db.datasets.put(sampleDataset);
      migrated.push(sampleDataset);
    }
    const currentProjectId = useProjectStore.getState().currentProjectId;
    const projectDatasets = migrated.filter((d) => d.projectId === currentProjectId);
    set({
      datasets: migrated,
      selectedDatasetId: projectDatasets.length > 0 ? projectDatasets[0].id : (migrated[0]?.id ?? ''),
    });
  },
  addDataset: async (dataset) => {
    const currentProjectId = dataset.projectId ?? useProjectStore.getState().currentProjectId;
    const newDataset: Dataset = {
      ...dataset,
      id: `dataset-${Date.now()}`,
      projectId: currentProjectId,
      importedAt: new Date().toISOString(),
      rowCount: dataset.data.length,
      columnCount: dataset.columns.length,
    };
    await db.datasets.put(newDataset);
    set({ datasets: [newDataset, ...get().datasets], selectedDatasetId: newDataset.id });
  },
  selectDataset: (datasetId) => set({ selectedDatasetId: datasetId }),
  updateColumnType: async (datasetId, columnName, type) => {
    const datasets = get().datasets.map((dataset) =>
      dataset.id === datasetId
        ? { ...dataset, columns: dataset.columns.map((column) => (column.name === columnName ? { ...column, type } : column)) }
        : dataset,
    );
    const updated = datasets.find((dataset) => dataset.id === datasetId);
    if (updated) await db.datasets.put(updated);
    set({ datasets });
  },
  getProjectDatasets: (projectId) => get().datasets.filter((d) => d.projectId === projectId),
}));
