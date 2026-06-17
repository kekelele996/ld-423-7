import { useEffect, useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { Project } from '../../types';

export const ProjectSwitcher = () => {
  const projects = useProjectStore((state) => state.projects);
  const currentProjectId = useProjectStore((state) => state.currentProjectId);
  const setCurrentProject = useProjectStore((state) => state.setCurrentProject);
  const addProject = useProjectStore((state) => state.addProject);
  const loadProjects = useProjectStore((state) => state.loadProjects);

  const [isOpen, setIsOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newColor, setNewColor] = useState('#3b82f6');

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const currentProject = projects.find((p) => p.id === currentProjectId);

  const colorOptions = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await addProject({
      name: newName.trim(),
      description: newDesc.trim(),
      color: newColor,
    });
    setNewName('');
    setNewDesc('');
    setNewColor('#3b82f6');
    setShowCreate(false);
    setIsOpen(false);
  };

  return (
    <div className="project-switcher" style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          border: '1px solid var(--line)',
          background: 'var(--surface-raised)',
          color: 'var(--ink)',
          padding: '9px 13px',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: currentProject?.color ?? '#3b82f6',
            display: 'inline-block',
          }}
        />
        <strong>{currentProject?.name ?? '选择课题'}</strong>
        <span style={{ opacity: 0.6, marginLeft: '4px' }}>▾</span>
      </button>

      {isOpen && (
        <>
          <div
            onClick={() => {
              setIsOpen(false);
              setShowCreate(false);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 20,
            }}
          />
          <div
            className="project-dropdown"
            style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              left: 0,
              minWidth: '280px',
              background: 'var(--surface-raised)',
              border: '1px solid var(--line)',
              zIndex: 30,
              padding: '8px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ display: 'grid', gap: '4px', maxHeight: '280px', overflowY: 'auto' }}>
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setCurrentProject(project.id);
                    setIsOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    border: '1px solid var(--line)',
                    background: project.id === currentProjectId ? 'color-mix(in oklch, var(--accent) 12%, var(--surface-raised))' : 'transparent',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    borderColor: project.id === currentProjectId ? 'var(--accent)' : 'var(--line)',
                  }}
                >
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: project.color,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong style={{ display: 'block' }}>{project.name}</strong>
                    {project.description && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{project.description}</span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
              {!showCreate ? (
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  style={{
                    width: '100%',
                    padding: '9px',
                    border: '1px dashed var(--line)',
                    background: 'transparent',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                  }}
                >
                  + 新建课题
                </button>
              ) : (
                <div style={{ display: 'grid', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="课题名称"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="课题描述（可选）"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '6px' }}>选择颜色</div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {colorOptions.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewColor(c)}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: c,
                            border: newColor === c ? '2px solid var(--ink)' : '2px solid transparent',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      style={{
                        flex: 1,
                        padding: '8px',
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
                      onClick={() => void handleCreate()}
                      style={{
                        flex: 1,
                        padding: '8px',
                        border: '1px solid var(--accent)',
                        background: 'var(--accent)',
                        color: 'var(--surface-raised)',
                        cursor: 'pointer',
                      }}
                    >
                      创建
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
