import { describe, expect, it } from 'vitest'
import { exampleProject, blankProject } from './projects'
import { composeReport, parseNarrative, reportMarkdown } from './report'

const date = '2026-11-28'

describe('report composer', () => {
  it('writes one upshot for an empty project and points later stages onward', () => {
    const project = blankProject({ question: 'What could the future of work in Southeast Asia look like by 2040?' })
    const insight = composeReport(project, 'insight', date)
    expect(insight.sections).toHaveLength(1)
    expect(insight.sections[0].paragraphs[0]).toContain('have not been worked on yet')
    const briefing = composeReport(project, 'briefing', date)
    expect(briefing.sections.find((section) => section.id === 'signals')?.emptyTo).toBe('/project/scan')
    expect(briefing.sections.find((section) => section.id === 'envision')?.emptyTo).toBe('/project/envision')
    const full = composeReport(project, 'full', date)
    expect(full.sections.find((section) => section.id === 'methods')?.paragraphs.join(' ')).toContain('Agents sense')
    expect(full.sections.find((section) => section.id === 'methods')?.paragraphs.join(' ')).toContain('regional, anticipatory')
    expect(reportMarkdown(insight)).toContain(project.question)
    expect(reportMarkdown(insight).includes('sk-test-secret')).toBe(false)
  })

  it('scales a populated project from one paragraph to the full study', () => {
    const project = blankProject({
      question: 'What could the future of work in Southeast Asia look like by 2040?',
      title: 'Future of work in Southeast Asia',
      context: 'A regional scan for colleagues.',
      scope: 'regional',
      aim: 'anticipate',
    })
    project.goodLooksLike = 'Young people can see a route into decent work.'
    project.boundariesIn = ['Wage work and informal work']
    project.signals = [
      {
        id: 's1',
        title: 'Platform work is spreading',
        summary: 'The count is uncertain.',
        source: 'ILO',
        date: '2026-11-28',
        steep: 'economic',
        cla: 'systemic',
        origin: 'own',
      },
    ]
    project.nodes = [
      {
        id: 'n1',
        label: 'Wages',
        steep: 'economic',
        cla: 'systemic',
        stability: 'emergent',
        x: 0,
        y: 0,
        summary: 'Pay sets the doorway.',
        assumptions: ['The minimum wage is enforced.'],
        sources: [],
        origin: 'own',
      },
    ]
    project.scenarios = [
      {
        id: 'sc1',
        name: 'A mended bargain',
        gist: 'The route holds.',
        pathway: '',
        clientTest: '',
        assumptions: ['Employers stay in the room.'],
        drivers: { energy: 50, pathways: 50, fiscal: 50, climate: 50, trust: 50 },
        layers: [],
        origin: 'own',
      },
    ]
    project.workshop.mustBeTrue = 'A young person can name the route.'
    project.workshop.dayInLife = 'The commute is one ride.'
    project.workshop.underneath = 'A promise kept in public.'
    project.options = [{ id: 'o1', title: 'A pathway compact', move: 'Join the route.', holders: '', asks: '', watch: '18-month outcomes', stop: '', origin: 'own' }]
    project.indicators = [{ id: 'i1', name: 'Youth absorption', surprise: 'rates do not move', where: 'Labour survey', next: '2027', origin: 'own' }]
    project.claims = [
      {
        id: 'c1',
        statement: 'Platform work grows faster than the rules.',
        calledOn: '2026-11-28',
        horizon: '2030',
        structure: 'unstable',
        confidence: null,
        outcome: 'open',
        outcomeNote: '',
        authorLabel: 'Tester',
        example: false,
      },
    ]

    const insight = composeReport(project, 'insight', date)
    expect(insight.sections[0].paragraphs[0]).toContain('decent work')
    expect(insight.sections[0].paragraphs[0]).toContain('A mended bargain')
    expect(insight.sections[0].paragraphs[0]).toContain('none recommended')
    expect(insight.sections[0].paragraphs[0]).toContain('Youth absorption')

    const briefing = composeReport(project, 'briefing', date)
    expect(briefing.sections.find((section) => section.id === 'signals')?.bullets[0]).toContain('ILO')
    expect(briefing.sections.find((section) => section.id === 'scenarios')?.bullets[0]).toContain('The route holds')
    expect(briefing.sections.find((section) => section.id === 'options')?.paragraphs[0]).toContain('None of these options is recommended')
    expect(briefing.sections.find((section) => section.id === 'envision')?.bullets.join(' ')).toContain('A day in the life')

    const full = composeReport(project, 'full', date)
    expect(full.sections.find((section) => section.id === 'claims')?.bullets[0]).toContain('Platform work grows')
    expect(full.sections.find((section) => section.id === 'scenarios')?.bullets.join(' ')).toContain('minimum wage')
    expect(full.sections.map((section) => section.heading)).toContain('Methods note')
  })

  it('includes the example project’s frame in the full study', () => {
    const full = composeReport(exampleProject(), 'full', date)
    expect(full.sections.find((section) => section.id === 'context')?.bullets.length).toBeGreaterThan(3)
    expect(full.sections.find((section) => section.id === 'actors')?.bullets.length).toBeGreaterThan(3)
    expect(full.sections.find((section) => section.id === 'layers')?.bullets.join(' ')).toContain('Litany')
    expect(full.sections.find((section) => section.id === 'layers')?.bullets.join(' ')).toContain('Myth and metaphor')
    expect(parseNarrative('{"prose":"Only what was written."}')).toBe('Only what was written.')
  })
})
