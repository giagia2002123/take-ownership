const GRADE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  A: { bg: '#06D6A0', text: '#073B4C', label: 'Like new' },
  B: { bg: '#FFC145', text: '#073B4C', label: 'Light wear' },
  C: { bg: '#F78C6B', text: '#073B4C', label: 'Visible wear' },
  Parts: { bg: '#EF476F', text: '#fff', label: 'For parts' },
}

export function GradeBadge({ grade, showLabel = false }: { grade: string; showLabel?: boolean }) {
  const cfg = GRADE_COLORS[grade] ?? { bg: '#ccc', text: '#000', label: grade }
  return (
    <span style={{
      background: cfg.bg,
      color: cfg.text,
      fontFamily: 'var(--font-mono)',
      fontWeight: 600,
      fontSize: '0.75rem',
      padding: '2px 8px',
      borderRadius: '6px',
      whiteSpace: 'nowrap',
    }}>
      {grade}{showLabel ? ` — ${cfg.label}` : ''}
    </span>
  )
}

export function gradeLabel(grade: string): string {
  return GRADE_COLORS[grade]?.label ?? grade
}
