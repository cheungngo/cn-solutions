export const CNS_THEME_TOKENS = Object.freeze({
  primary: '#087e91',
  primaryHover: '#066473',
  primarySurface: '#e2f1f5',
  navyInk: '#163b55',
  surfaceBg: '#f3f7fa',
  cardBg: '#ffffff',
  border: '#dce6ef',
  danger: '#c62828',
  warning: '#d97706',
  success: '#15803d'
});

export function formatHkdCents(cents) {
  const n = Number(BigInt(cents ?? 0)) / 100;
  return `HK$${n.toLocaleString('en-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
