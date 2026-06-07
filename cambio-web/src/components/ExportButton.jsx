import { Download } from 'lucide-react';
import { downloadCsv } from '../services/utils';

const ExportButton = ({ rows, filename = 'taxas.csv' }) => {
  const handle = () => downloadCsv(rows, filename);

  return (
    <button
      onClick={handle}
      className="btn-secondary"
      title="Exportar CSV"
    >
      <Download className="h-4 w-4" />
      <span className="hidden sm:inline">Exportar</span>
    </button>
  );
};

export default ExportButton;
