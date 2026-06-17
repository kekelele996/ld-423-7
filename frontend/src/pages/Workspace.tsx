import { useEffect, useMemo } from 'react';
import { DataType } from '../types';
import { DataGrid } from '../components/common/DataGrid';
import { FilterPanel } from '../components/common/FilterPanel';
import { EmptyState } from '../components/common/EmptyState';
import { useDataImport } from '../hooks/useDataImport';
import { useDatasetStore } from '../stores/datasetStore';
import { useProjectStore } from '../stores/projectStore';

export const Workspace = () => {
  const { importFile, error } = useDataImport();
  const datasets = useDatasetStore((state) => state.datasets);
  const selectedDatasetId = useDatasetStore((state) => state.selectedDatasetId);
  const loadDatasets = useDatasetStore((state) => state.loadDatasets);
  const addDataset = useDatasetStore((state) => state.addDataset);
  const selectDataset = useDatasetStore((state) => state.selectDataset);
  const updateColumnType = useDatasetStore((state) => state.updateColumnType);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const currentProject = useProjectStore((state) => state.projects).find((p) => p.id === currentProjectId);

  const projectDatasets = useMemo(() => datasets.filter((d) => d.projectId === currentProjectId), [datasets, currentProjectId]);
  const dataset = useMemo(() => {
    const selected = projectDatasets.find((candidate) => candidate.id === selectedDatasetId);
    return selected ?? projectDatasets[0];
  }, [projectDatasets, selectedDatasetId]);

  useEffect(() => {
    void loadDatasets();
  }, [loadDatasets]);

  useEffect(() => {
    if (dataset && dataset.id !== selectedDatasetId) {
      selectDataset(dataset.id);
    }
  }, [dataset, selectedDatasetId, selectDataset]);

  return (
    <main className="page">
      <section className="page-head">
        <div>
          <span className="eyebrow">Workspace</span>
          <h1>数据工作台</h1>
          {currentProject && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', color: 'var(--muted)' }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: currentProject.color,
                  display: 'inline-block',
                }}
              />
              <span>当前课题：{currentProject.name}</span>
            </div>
          )}
        </div>
        <label className="file-button">
          导入 CSV/JSON
          <input
            type="file"
            accept=".csv,.json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const imported = await importFile(file);
              if (imported) await addDataset(imported);
            }}
          />
        </label>
      </section>
      {error ? <div className="error-box">{error}</div> : null}
      {dataset ? (
        <div className="workspace-grid">
          <aside className="dataset-list">
            {projectDatasets.map((candidate) => (
              <button
                key={candidate.id}
                className={candidate.id === dataset.id ? 'is-active' : ''}
                onClick={() => selectDataset(candidate.id)}
              >
                <strong>{candidate.name}</strong>
                <span>{candidate.rowCount} 行 · {candidate.columnCount} 列</span>
              </button>
            ))}
          </aside>
          <section className="data-panel">
            <div className="column-editor">
              {dataset.columns.map((column) => (
                <label key={column.name}>
                  <span>{column.name}</span>
                  <select
                    value={column.type}
                    onChange={(event) => updateColumnType(dataset.id, column.name, event.target.value as DataType)}
                  >
                    {Object.values(DataType).map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <DataGrid rows={dataset.data} columns={dataset.columns} />
          </section>
          <FilterPanel datasetId={dataset.id} />
        </div>
      ) : (
        <EmptyState title="当前课题暂无数据集" description="导入 CSV 或 JSON 后开始筛选和分析。" />
      )}
    </main>
  );
};
