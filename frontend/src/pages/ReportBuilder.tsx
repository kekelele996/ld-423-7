import { useEffect, useMemo, useState } from 'react';
import { DraggableGrid } from '../components/common/DraggableGrid';
import { EmptyState } from '../components/common/EmptyState';
import { useChartStore } from '../stores/chartStore';
import { useReportStore } from '../stores/reportStore';
import { useProjectStore } from '../stores/projectStore';

export const ReportBuilder = () => {
  const charts = useChartStore((state) => state.charts);
  const reports = useReportStore((state) => state.reports);
  const activeReportId = useReportStore((state) => state.activeReportId);
  const saveReport = useReportStore((state) => state.saveReport);
  const loadReports = useReportStore((state) => state.loadReports);
  const setActiveReport = useReportStore((state) => state.setActiveReport);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const currentProject = useProjectStore((state) => state.projects).find((p) => p.id === currentProjectId);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const projectCharts = useMemo(() => charts.filter((c) => c.projectId === currentProjectId), [charts, currentProjectId]);
  const projectReports = useMemo(() => reports.filter((r) => r.projectId === currentProjectId), [reports, currentProjectId]);
  const report = useMemo(() => {
    const active = projectReports.find((candidate) => candidate.id === activeReportId);
    return active ?? projectReports[0];
  }, [projectReports, activeReportId]);

  useEffect(() => {
    if (report && report.id !== activeReportId) {
      setActiveReport(report.id);
    }
  }, [report, activeReportId, setActiveReport]);

  const handleCreateReport = async () => {
    if (!newName.trim()) return;
    await saveReport({
      name: newName.trim(),
      description: newDesc.trim() || '新建报告',
      chartIds: [],
      layout: [],
      exportStatus: 'Draft',
      projectId: currentProjectId,
    });
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
  };

  return (
    <main className="page">
      <section className="page-head">
        <div>
          <span className="eyebrow">Report</span>
          <h1>报告组装</h1>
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
              <span style={{ marginLeft: '12px' }}>共 {projectReports.length} 份报告</span>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {report ? (
            <button
              className="primary-action"
              onClick={() => saveReport({ ...report, exportStatus: 'Ready', updatedAt: new Date().toISOString() })}
            >
              标记可导出
            </button>
          ) : null}
          {!showCreate ? (
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              style={{
                padding: '9px 13px',
                border: '1px solid var(--line)',
                background: 'var(--surface-raised)',
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              + 新建报告
            </button>
          ) : null}
        </div>
      </section>

      {showCreate && (
        <div
          style={{
            marginBottom: '20px',
            padding: '18px',
            border: '1px solid var(--line)',
            background: 'var(--surface-raised)',
            display: 'grid',
            gap: '12px',
          }}
        >
          <input
            type="text"
            placeholder="报告名称"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="text"
            placeholder="报告描述（可选）"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              style={{
                padding: '8px 16px',
                border: '1px solid var(--line)',
                background: 'transparent',
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void handleCreateReport()}
              style={{
                padding: '8px 16px',
                border: '1px solid var(--accent)',
                background: 'var(--accent)',
                color: 'var(--surface-raised)',
                cursor: 'pointer',
              }}
            >
              创建报告
            </button>
          </div>
        </div>
      )}

      {projectReports.length > 0 && (
        <div
          className="report-list"
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '20px',
            flexWrap: 'wrap',
          }}
        >
          {projectReports.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveReport(r.id)}
              style={{
                padding: '10px 14px',
                border: r.id === report?.id ? '1px solid var(--accent)' : '1px solid var(--line)',
                background: r.id === report?.id ? 'color-mix(in oklch, var(--accent) 12%, var(--surface-raised))' : 'var(--surface-raised)',
                color: 'var(--ink)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <strong>{r.name}</strong>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' }}>
                {r.chartIds.length} 张图表 · {r.exportStatus}
              </div>
            </button>
          ))}
        </div>
      )}

      {report ? (
        <DraggableGrid
          report={report}
          charts={projectCharts}
          onAddChart={(chartId) => {
            if (report.chartIds.includes(chartId)) return;
            void saveReport({
              ...report,
              chartIds: [...report.chartIds, chartId],
              updatedAt: new Date().toISOString(),
            });
          }}
        />
      ) : (
        <EmptyState
          title="当前课题暂无报告"
          description={showCreate ? '填写报告信息并创建。' : '点击上方"新建报告"按钮开始创建。'}
        />
      )}
    </main>
  );
};
