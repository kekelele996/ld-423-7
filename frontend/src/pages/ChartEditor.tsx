import { useEffect, useMemo, useState } from 'react';
import { ChartConfig, ChartType, ColorScheme } from '../types';
import { ChartPreview } from '../components/common/ChartPreview';
import { ColorPicker } from '../components/common/ColorPicker';
import { FieldSelector } from '../components/common/FieldSelector';
import { useChartConfig } from '../hooks/useChartConfig';
import { useChartStore } from '../stores/chartStore';
import { useDatasetStore } from '../stores/datasetStore';
import { useProjectStore } from '../stores/projectStore';

export const ChartEditor = () => {
  const datasets = useDatasetStore((state) => state.datasets);
  const selectedDatasetId = useDatasetStore((state) => state.selectedDatasetId);
  const selectDataset = useDatasetStore((state) => state.selectDataset);
  const charts = useChartStore((state) => state.charts);
  const saveChart = useChartStore((state) => state.saveChart);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const currentProject = useProjectStore((state) => state.projects).find((p) => p.id === currentProjectId);

  const projectDatasets = useMemo(() => datasets.filter((d) => d.projectId === currentProjectId), [datasets, currentProjectId]);
  const projectCharts = useMemo(() => charts.filter((c) => c.projectId === currentProjectId), [charts, currentProjectId]);

  const dataset = useMemo(() => {
    const selected = projectDatasets.find((candidate) => candidate.id === selectedDatasetId);
    return selected ?? projectDatasets[0];
  }, [projectDatasets, selectedDatasetId]);

  const { suggestedConfig, validateConfig } = useChartConfig(dataset, currentProjectId);
  const [config, setConfig] = useState<ChartConfig | undefined>(suggestedConfig);
  const errors = useMemo(() => (config ? validateConfig(config) : []), [config, validateConfig]);

  const updateConfig = (patch: Partial<ChartConfig>) => {
    setConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  useEffect(() => {
    if (!config && suggestedConfig) setConfig(suggestedConfig);
  }, [config, suggestedConfig]);

  useEffect(() => {
    if (dataset && suggestedConfig && (!config || config.datasetId !== dataset.id)) {
      setConfig(suggestedConfig);
    }
  }, [dataset, suggestedConfig, config]);

  if (!dataset) {
    return (
      <main className="page">
        <section className="page-head">
          <div>
            <span className="eyebrow">Editor</span>
            <h1>图表编辑器</h1>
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
        <div
          style={{
            padding: '48px',
            border: '1px solid var(--line)',
            background: 'var(--surface-raised)',
            textAlign: 'center',
            color: 'var(--muted)',
          }}
        >
          当前课题暂无数据集，请先在工作台导入数据。
        </div>
      </main>
    );
  }

  return (
    <main className="page editor-grid">
      <aside className="config-rail">
        <span className="eyebrow">Editor</span>
        <h1>图表编辑器</h1>
        {currentProject && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px', color: 'var(--muted)', fontSize: '0.85rem' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: currentProject.color,
                display: 'inline-block',
              }}
            />
            <span>{currentProject.name}</span>
          </div>
        )}
        <label className="field-control">
          <span>数据集</span>
          <select
            value={dataset.id}
            onChange={(event) => {
              selectDataset(event.target.value);
              const nextDataset = projectDatasets.find((candidate) => candidate.id === event.target.value);
              if (nextDataset)
                updateConfig({
                  projectId: currentProjectId,
                  datasetId: nextDataset.id,
                  xField: nextDataset.columns[0]?.name ?? '',
                  yField: nextDataset.columns.find((c) => c.type === 'Number')?.name ?? nextDataset.columns[1]?.name ?? '',
                });
            }}
          >
            {projectDatasets.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </select>
        </label>
        <FieldSelector label="X 轴" columns={dataset.columns} value={config?.xField ?? ''} onChange={(xField) => updateConfig({ xField })} />
        <FieldSelector label="Y 轴" columns={dataset.columns} value={config?.yField ?? ''} numericOnly onChange={(yField) => updateConfig({ yField })} />
        <FieldSelector label="分组字段" columns={dataset.columns} value={config?.groupField ?? ''} onChange={(groupField) => updateConfig({ groupField })} />
      </aside>
      <section className="preview-stage">
        {config ? <ChartPreview dataset={dataset} config={config} /> : null}
      </section>
      <aside className="config-rail">
        <label className="field-control">
          <span>图表名称</span>
          <input
            value={config?.name ?? ''}
            onChange={(event) => updateConfig({ name: event.target.value, title: event.target.value })}
          />
        </label>
        <label className="field-control">
          <span>图表类型</span>
          <select
            value={config?.type ?? ChartType.Scatter}
            onChange={(event) => updateConfig({ type: event.target.value as ChartType })}
          >
            {Object.values(ChartType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <ColorPicker value={config?.colorScheme ?? ColorScheme.Scientific} onChange={(colorScheme: ColorScheme) => updateConfig({ colorScheme })} />
        {errors.map((error) => (
          <div className="error-box" key={error}>
            {error}
          </div>
        ))}
        <button
          className="primary-action"
          type="button"
          onClick={() => {
            if (config) void saveChart(config);
          }}
        >
          保存图表
        </button>
        <div className="saved-list">
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '4px' }}>
            课题内图表（{projectCharts.length}）：
          </div>
          {projectCharts.map((chart) => (
            <span key={chart.id}>{chart.name}</span>
          ))}
        </div>
      </aside>
    </main>
  );
};
