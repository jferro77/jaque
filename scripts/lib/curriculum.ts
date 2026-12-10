import type { CurriculumItem } from '../../src/lib/plan.ts'

/** Lee las líneas "1. **N1-TAC-01 — Título.** … Lichess: `a`, `b`." del temario. */
export function parseCurriculum(md: string): CurriculumItem[] {
  const out: CurriculumItem[] = []
  const re = /^\s*\d+\.\s+\*\*(N(\d)-([A-Z]{3})-\d{2})\s+—\s+(.+?)\*\*(.*)$/
  for (const line of md.split('\n')) {
    const m = re.exec(line)
    if (!m) continue
    const lich = /Lichess:\s*(.*)$/.exec(m[5])
    const themes = lich ? [...lich[1].matchAll(/`([A-Za-z0-9]+)`/g)].map((x) => x[1]) : []
    out.push({ id: m[1], level: Number(m[2]), pillar: m[3], title: m[4].replace(/\.$/, ''), themes })
  }
  return out
}
