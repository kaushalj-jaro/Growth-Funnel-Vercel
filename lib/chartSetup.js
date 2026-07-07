import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
  ArcElement, Tooltip, Legend, Filler
);

ChartJS.defaults.color = '#64748b';
ChartJS.defaults.borderColor = '#e2e8f0';
ChartJS.defaults.font.family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

export const TOOLTIP_THEME = {
  backgroundColor: '#ffffff',
  titleColor: '#1e293b',
  bodyColor: '#475569',
  borderColor: '#bfdbfe',
  borderWidth: 1,
  padding: 10,
  titleFont: { weight: '600', size: 12 },
  cornerRadius: 6,
};

// Blue-forward palette for multi-series charts (kept subtle, no dark colors).
export const BLUE_PALETTE = [
  '#2563eb', '#60a5fa', '#1d4ed8', '#93c5fd', '#1e40af', '#bfdbfe', '#3b82f6',
];
