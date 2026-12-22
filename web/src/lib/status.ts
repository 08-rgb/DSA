/**
 * Human-facing labels for canonical snake_case status values.
 * Canonical values stay available in `data-status` attributes, `title`
 * tooltips and provenance drawers — only display text is humanized.
 */
export const STATUS_LABELS: Record<string, string> = {
  verified_executed: 'Verified Code',
  partially_verified: 'In Review',
  reviewed_unexecuted: 'Reviewed Code',
  verification_pending: 'Pending Check',
  documented_decision: 'Documented',
  verified_implementation: 'Verified Impl',
  inherited: 'Legacy / Cited',
  not_applicable: 'No code',
};

/** Human label for a status pill; falls back to spaced-out words. */
export function humanStatus(status?: string | null): string {
  if (!status) return '';
  return STATUS_LABELS[status] ?? status.replaceAll('_', ' ');
}

/** Human maturity dot meter, e.g. ●●●●○○○○ for level 4 of 8. */
export function maturityDots(level: number): string {
  const clamped = Math.max(0, Math.min(8, level));
  return '●'.repeat(clamped) + '○'.repeat(8 - clamped);
}
