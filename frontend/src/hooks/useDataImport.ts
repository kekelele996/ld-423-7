import { useState } from 'react';
import { Dataset } from '../types';
import { buildColumns, parseCsv, parseJsonRows } from '../utils/csvParser';

export const useDataImport = () => {
  const [error, setError] = useState<string | null>(null);

  const importFile = async (file: File): Promise<Omit<Dataset, 'id' | 'projectId' | 'importedAt' | 'rowCount' | 'columnCount'> | null> => {
    setError(null);
    try {
      const text = await file.text();
      const rows = file.name.toLowerCase().endsWith('.json') ? parseJsonRows(text) : await parseCsv(text);
      const dataset = {
        name: file.name.replace(/\.(csv|json)$/i, ''),
        description: '通过工作台导入的数据集',
        sourceFileName: file.name,
        columns: buildColumns(rows),
        tags: ['imported'],
        data: rows,
      };
      return dataset;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '文件解析失败');
      return null;
    }
  };

  return { importFile, error };
};
