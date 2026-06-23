import { normalizeDashboardPayload } from './src/features/catalog-dashboard/api/dashboardApi.js';
import { fallbackDashboardPayload } from './src/features/catalog-dashboard/data/catalogDashboardData.js';

try {
  const normalized = normalizeDashboardPayload(fallbackDashboardPayload);
} catch (err) {
  console.error('Normalization error:', err);
  process.exit(1);
}
