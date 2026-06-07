const scale = (val, min, max, height) => {
  if (max === min) return height / 2;
  return height - ((val - min) / (max - min)) * height;
};

const buildPath = (data, w, h, padding = 4) => {
  if (!data || data.length === 0) return '';
  const values = data.map(Number);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = (w - padding * 2) / Math.max(1, values.length - 1);
  return values
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${padding + i * step} ${scale(v, min, max, h - padding * 2) + padding}`)
    .join(' ');
};

const Sparkline = ({ data = [], width = 96, height = 28, color = '#f5a623' }) => {
  const path = buildPath(data, width, height);
  const areaPath = data.length > 1
    ? `${path} L ${width - 4} ${height - 4} L 4 ${height - 4} Z`
    : '';

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <rect x="0" y="0" width={width} height={height} rx="6" fill="transparent" />
      {areaPath && (
        <path d={areaPath} fill={color} fillOpacity="0.08" stroke="none" />
      )}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
    </svg>
  );
};

export default Sparkline;
