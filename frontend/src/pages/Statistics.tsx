import { useEffect, useMemo, useState } from 'react';
import { DataGrid } from '../components/common/DataGrid';
import { FieldSelector } from '../components/common/FieldSelector';
import { StatCard } from '../components/common/StatCard';
import { useDatasetStore } from '../stores/datasetStore';
import { calculateStatSummary, correlation } from '../utils/statistics';
import { DataType } from '../types';
import { useProjectStore } from '../stores/projectStore';
import { EmptyState } from '../components/common/EmptyState';

export const Statistics = () => {
  const datasets = useDatasetStore((state) => state.datasets);
  const selectedDatasetId = useDatasetStore((state) => state.selectedDatasetId);
  const selectDataset = useDatasetStore((state) => state.selectDataset);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const currentProject = useProjectStore((state) => state.projects).find((p) => p.id === currentProjectId);

  const projectDatasets = useMemo(() => datasets.filter((d) => d.projectId === currentProjectId), [datasets, currentProjectId]);
  const dataset = useMemo(() => {
    const selected = projectDatasets.find((candidate) => candidate.id === selectedDatasetId);
    return selected ?? projectDatasets[0];
  }, [projectDatasets, selectedDatasetId]);

  const numericColumns = useMemo(() => (dataset ? dataset.columns.filter((column) => column.type === 'Number') : []), [dataset]);
  const [field, setField] = useState(numericColumns[0]?.name ?? '');

  useEffect(() => {
    if (numericColumns.length > 0 && !numericColumns.some((c) => c.name === field)) {
      setField(numericColumns[0].name);
    }
  }, [numericColumns, field]);

  const summary = useMemo(() => (dataset ? calculateStatSummary(dataset.id, dataset.data, field) : {
    mean: 0,
    median: 0,
    standardDeviation: 0,
    min: 0,
    max: 0,
    nullCount: 0,
  }), [dataset, field]);

  const matrixRows = useMemo(
    () =>
      numericColumns.map((column) => ({
        field: column.name,
        ...Object.fromEntries(
          numericColumns.map((other) => [
            other.name,
            dataset ? Number(correlation(dataset.data, column.name, other.name).toFixed(3)) : 0,
          ]),
        ),
      })),
    [dataset, numericColumns],
  );

  if (!dataset) {
    return (
      <main className="page">
        <section className="page-head">
          <div>
            <span className="eyebrow">Statistics</span>
            <h1>统计分析</h1>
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
        </section>
        <EmptyState title="当前课题暂无数据集" description="请先在工作台导入数据后再进行统计分析。" />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="page-head">
        <div>
          <span className="eyebrow">Statistics</span>
          <h1>统计分析</h1>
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
              {projectDatasets.length > 1 && (
                <select
                  value={dataset.id}
                  onChange={(e) => selectDataset(e.target.value)}
                  style={{ marginLeft: '12px', width: 'auto', minWidth: '160px' }}
                >
                  {projectDatasets.map((ds) => (
                    <option key={ds.id} value={ds.id}>
                      {ds.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
        <FieldSelector label="分析字段" columns={dataset.columns} value={field} numericOnly onChange={setField} />
      </section>
      <section className="stats-grid">
        <StatCard label="均值" value={summary.mean} />
        <StatCard label="中位数" value={summary.median} />
        <StatCard label="标准差" value={summary.standardDeviation} />
        <StatCard label="最小值" value={summary.min} />
        <StatCard label="最大值" value={summary.max} />
        <StatCard label="空值数" value={summary.nullCount} />
      </section>
      <section className="analysis-block">
        <h2>相关性矩阵</h2>
        <DataGrid
          rows={matrixRows}
          columns={[{ name: 'field', type: DataType.String }, ...numericColumns]}
          maxHeight={320}
        />
      </section>
    </main>
  );
};
