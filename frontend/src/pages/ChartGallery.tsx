import { useMemo, useState, useEffect } from 'react';
import { ChartPreview } from '../components/common/ChartPreview';
import { EmptyState } from '../components/common/EmptyState';
import { useChartStore } from '../stores/chartStore';
import { useDatasetStore } from '../stores/datasetStore';
import { useProjectStore } from '../stores/projectStore';

export const ChartGallery = () => {
  const [query, setQuery] = useState('');
  const charts = useChartStore((state) => state.charts);
  const datasets = useDatasetStore((state) => state.datasets);
  const loadCharts = useChartStore((state) => state.loadCharts);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const currentProject = useProjectStore((state) => state.projects).find((p) => p.id === currentProjectId);

  useEffect(() => {
    void loadCharts();
  }, [loadCharts]);

  const projectCharts = useMemo(() => charts.filter((c) => c.projectId === currentProjectId), [charts, currentProjectId]);
  const projectDatasetIds = useMemo(() => new Set(datasets.filter((d) => d.projectId === currentProjectId).map((d) => d.id)), [datasets, currentProjectId]);
  const visible = useMemo(
    () => projectCharts.filter((chart) => chart.name.toLowerCase().includes(query.toLowerCase()) || chart.tags.some((tag) => tag.includes(query))),
    [projectCharts, query],
  );

  return (
    <main className="page">
      <section className="page-head">
        <div>
          <span className="eyebrow">Gallery</span>
          <h1>图表库</h1>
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
              <span style={{ marginLeft: '12px' }}>共 {projectCharts.length} 张图表</span>
            </div>
          )}
        </div>
        <input className="search-input" placeholder="搜索名称或标签" value={query} onChange={(event) => setQuery(event.target.value)} />
      </section>
      {visible.length === 0 ? (
        <EmptyState title="当前课题没有匹配图表" description="调整关键词，或回到编辑器保存新的图表。" />
      ) : (
        <section className="gallery-grid">
          {visible.map((chart) => {
            const chartDataset = datasets.find((dataset) => dataset.id === chart.datasetId && projectDatasetIds.has(dataset.id));
            return (
              <article className="gallery-item" key={chart.id}>
                <ChartPreview config={chart} dataset={chartDataset} compact />
                <strong>{chart.name}</strong>
                <span>{chart.type} · {chart.colorScheme}</span>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
};
