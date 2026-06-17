import Dexie, { Table } from 'dexie';
import { ChartConfig, Dataset, Filter, Project, Report } from '../types';

class ResearchDataDb extends Dexie {
  projects!: Table<Project, string>;
  datasets!: Table<Dataset, string>;
  charts!: Table<ChartConfig, string>;
  reports!: Table<Report, string>;
  filters!: Table<Filter, string>;

  constructor() {
    super('research-data-visualizer');
    this.version(2).stores({
      projects: 'id, name, createdAt, updatedAt',
      datasets: 'id, projectId, name, importedAt, *tags',
      charts: 'id, projectId, datasetId, name, type, *tags',
      reports: 'id, projectId, name, updatedAt, exportStatus',
      filters: 'id, datasetId, fieldName, active',
    });
  }
}

export const db = new ResearchDataDb();
