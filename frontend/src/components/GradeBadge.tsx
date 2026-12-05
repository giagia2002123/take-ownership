/* Grade badge — distinct color per grade, darkened for legibility on light panels */
export const GRADE_META: Record<string, { bg: string; text: string; label: string }> = {
  A:     { bg: '#06D6A0', text: '#03563f', label: 'Like new' },
  B:     { bg: '#FFC145', text: '#7a4f00', label: 'Light wear' },
  C:     { bg: '#F78C6B', text: '#6b2b0a', label: 'Visible wear' },
  Parts: { bg: '#EF476F', text: '#fff',    label: 'For parts' },
}

export function GradeBadge({ grade }: { grade: string }) {
  const m = GRADE_META[grade] ?? { bg: '#ccc', text: '#333', label: grade }
  return (
    <span style={{
      display: 'inline-block',
      background: m.bg,
      color: m.text,
      fontFamily: 'var(--font-mono)',
      fontWeight: 600,
      fontSize: '0.72rem',
      letterSpacing: '0.03em',
      padding: '2px 8px',
      borderRadius: 6,
      whiteSpace: 'nowrap',
    }}>
      {grade}
    </span>
  )
}

export function gradeLabel(grade: string): string {
  return GRADE_META[grade]?.label ?? grade
}
