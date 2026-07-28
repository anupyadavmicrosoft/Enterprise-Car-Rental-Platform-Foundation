import { SYSTEM_CONFIG } from '../constants/config-constants';

export function formatCurrency(amount: number, currency = SYSTEM_CONFIG.DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
