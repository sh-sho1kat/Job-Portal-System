import type { ProficiencyLevel } from '../applications/data'
import type { AiShortListStatus } from '../dashboard/data'
import { APPLICATIONS, AI_SHORTLIST_STATUS_LABEL } from '../applications/data'
import type { EmployerApplication, ResumeWorkExperience } from '../applications/data'
import { DEMO_NOW } from '../jobs/data'

export { AI_SHORTLIST_STATUS_LABEL, DEMO_NOW }

/**
 * Employer AI screening desk — seeded placeholder data and the local scoring
 * model behind the demo.
 *
 * application-service already stores a screening snapshot (`aiScore` +
 * `aiShortListStatus`). There is no screening-run endpoint or shared API client
 * yet, so this module keeps the reviewed explanations, per-role rubrics, and
 * local re-run scoring in the client. The shapes deliberately separate:
 *   - `ScreeningRecord` — what a run produced (score, status, timestamp, call)
 *   - `ScreeningEvidence` — what the profile actually contains, scored against
 *     the rubric in view
 *
 * The page footer states that runs and calls are local; replacing this seed
 * with `GET /api/companies/{companyId}/applications` plus the AI service's
 * `POST /api/ai/application/screening-score` is the integration seam.
 */

export type ScreeningDimension = 'skills' | 'experience' | 'education'

export type ScreeningSignals = Record<ScreeningDimension, number>

export type ScreeningReviewDecision = 'SHORTLIST' | 'HOLD' | 'DISMISS'

export interface ScreeningRubric {
  jobId: number
  requiredSkills: string[]
  preferredSkills: string[]
  minYears: number
  weights: ScreeningSignals
  autoShortlistThreshold: number
  relevanceKeywords: string[]
}

export interface ScreeningRecord {
  applicationId: number
  score: number | null
  status: AiShortListStatus
  /** The signal mix shown in the last run; null until the application is scored. */
  signals: ScreeningSignals | null
  screenedAt: string | null
  decision: ScreeningReviewDecision | null
  decidedAt: string | null
}

export interface MatchedSkill {
  required: string
  matchedAs: string
  proficiency: ProficiencyLevel | null
  years: number | null
  fromWork: boolean
}

export interface ScreeningEvidence {
  rawSignals: ScreeningSignals
  matchedSkills: MatchedSkill[]
  missingSkills: string[]
  matchedPreferred: MatchedSkill[]
  missingPreferred: string[]
  yearsExperience: number
  relevantRoles: ResumeWorkExperience[]
  currentRole: ResumeWorkExperience | null
  educationLabel: string | null
  strengths: string[]
  watchouts: string[]
}

export const REVIEW_THRESHOLD = 70
export const PENDING_THRESHOLD = 50
export const SEED_SCREENING_RUN_AT = '2025-12-05T16:30:00Z'

export const SCREENING_DIMENSIONS: ScreeningDimension[] = [
  'skills',
  'experience',
  'education',
]

export const SCREENING_DIMENSION_LABEL: Record<ScreeningDimension, string> = {
  skills: 'Skills',
  experience: 'Experience',
  education: 'Education',
}

export const SCREENING_DIMENSION_HINT: Record<ScreeningDimension, string> = {
  skills: 'Must-have coverage and depth on the resume.',
  experience: 'Years in the field and relevance of recent roles.',
  education: 'Degree field and level, a secondary signal.',
}

export const SCREENING_REVIEW_DECISION_LABEL: Record<ScreeningReviewDecision, string> = {
  SHORTLIST: 'Shortlist',
  HOLD: 'Hold for now',
  DISMISS: 'Not a fit',
}

export const SCREENING_FILTER_LABEL = {
  ALL: 'All',
  NEEDS_CALL: 'Needs a call',
  AUTO_SHORTLISTED: 'Auto-shortlisted',
  LOW_MATCH: 'Low match',
  NOT_SCREENED: 'Not screened',
} as const

export type ScreeningFilter = keyof typeof SCREENING_FILTER_LABEL

export const SCREENING_SORT_LABEL = {
  priority: 'Review priority',
  score: 'Highest score',
  newest: 'Newest first',
  name: 'Name A–Z',
} as const

export type ScreeningSort = keyof typeof SCREENING_SORT_LABEL

const DEFAULT_WEIGHTS: ScreeningSignals = {
  skills: 55,
  experience: 30,
  education: 15,
}

const DEFAULT_RUBRICS: Record<number, ScreeningRubric> = {
  11: {
    jobId: 11,
    requiredSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka'],
    preferredSkills: ['AWS', 'Kubernetes'],
    minYears: 7,
    weights: { ...DEFAULT_WEIGHTS },
    autoShortlistThreshold: 85,
    relevanceKeywords: [
      'backend',
      'software engineer',
      'platform',
      'architect',
      'payments',
      'infrastructure',
    ],
  },
  12: {
    jobId: 12,
    requiredSkills: ['Figma', 'Design systems', 'User research', 'Prototyping'],
    preferredSkills: ['Accessibility', 'Service design'],
    minYears: 5,
    weights: { skills: 50, experience: 35, education: 15 },
    autoShortlistThreshold: 85,
    relevanceKeywords: [
      'product design',
      'design lead',
      'interaction',
      'ux',
      'design systems',
      'user research',
    ],
  },
  13: {
    jobId: 13,
    requiredSkills: ['React', 'TypeScript', 'Accessibility', 'Testing', 'Design systems'],
    preferredSkills: ['Next.js', 'GraphQL', 'Web performance'],
    minYears: 5,
    weights: { skills: 55, experience: 30, education: 15 },
    autoShortlistThreshold: 85,
    relevanceKeywords: [
      'frontend',
      'front-end',
      'front end',
      'ui engineer',
      'react',
      'web',
    ],
  },
  14: {
    jobId: 14,
    requiredSkills: ['Kubernetes', 'Terraform', 'AWS', 'Observability'],
    preferredSkills: ['CI/CD', 'Go'],
    minYears: 4,
    weights: { skills: 55, experience: 30, education: 15 },
    autoShortlistThreshold: 85,
    relevanceKeywords: [
      'devops',
      'site reliability',
      'sre',
      'platform engineer',
      'cloud engineer',
      'infrastructure',
    ],
  },
}

export const SCREENING_RUBRICS = cloneRubrics(DEFAULT_RUBRICS)

function cloneRubrics(source: Record<number, ScreeningRubric>) {
  return Object.fromEntries(
    Object.entries(source).map(([jobId, rubric]) => [
      Number(jobId),
      cloneRubric(rubric),
    ]),
  )
}

export function cloneRubric(rubric: ScreeningRubric): ScreeningRubric {
  return {
    ...rubric,
    requiredSkills: [...rubric.requiredSkills],
    preferredSkills: [...rubric.preferredSkills],
    weights: { ...rubric.weights },
    relevanceKeywords: [...rubric.relevanceKeywords],
  }
}

export function defaultRubricFor(jobId: number) {
  const rubric = DEFAULT_RUBRICS[jobId]
  return rubric ? cloneRubric(rubric) : null
}

/**
 * Skill labels on a resume are rarely canonical. The matcher works on whole
 * words so "Java" does not also match "JavaScript", while a required "Testing"
 * can be evidenced by Jest, Vitest, Testing Library, Cypress, or Playwright.
 */
const SKILL_ALIASES: Record<string, string[]> = {
  Java: ['java'],
  'Spring Boot': ['spring boot', 'spring'],
  PostgreSQL: ['postgresql', 'postgres'],
  Kafka: ['kafka', 'apache kafka'],
  AWS: ['aws', 'amazon web services'],
  Kubernetes: ['kubernetes', 'k8s'],
  Figma: ['figma'],
  'Design systems': ['design systems', 'design system'],
  'User research': ['user research'],
  Prototyping: ['prototyping'],
  React: ['react', 'react js', 'reactjs'],
  TypeScript: ['typescript'],
  Accessibility: ['accessibility', 'a11y'],
  Testing: ['testing', 'testing library', 'jest', 'vitest', 'cypress', 'playwright'],
  'Next.js': ['next js', 'nextjs'],
  GraphQL: ['graphql'],
  'Web performance': ['web performance', 'performance'],
  Terraform: ['terraform'],
  Observability: ['observability', 'grafana', 'monitoring'],
  'CI/CD': ['ci cd', 'ci/cd', 'github actions', 'jenkins'],
  Go: ['go', 'golang'],
  'Service design': ['service design'],
}

const PROFICIENCY_QUALITY: Record<ProficiencyLevel, number> = {
  BEGINNER: 0.38,
  INTERMEDIATE: 0.68,
  ADVANCED: 0.88,
  EXPERT: 1,
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function includesWholePhrase(haystack: string, phrase: string) {
  return ` ${normalize(haystack)} `.includes(` ${normalize(phrase)} `)
}

function skillMatches(required: string, candidate: string) {
  const aliases = SKILL_ALIASES[required] ?? [required]
  return aliases.some((alias) => includesWholePhrase(candidate, alias))
}

function matchSkill(required: string, pools: SkillPoolEntry[]) {
  return pools.find((entry) => skillMatches(required, entry.name)) ?? null
}

interface SkillPoolEntry {
  name: string
  proficiency: ProficiencyLevel | null
  years: number | null
  fromWork: boolean
}

function buildSkillPool(application: EmployerApplication): SkillPoolEntry[] {
  const entries: SkillPoolEntry[] = application.resume.skills.map((skill) => ({
    name: skill.skillName,
    proficiency: skill.proficiencyLevel,
    years: skill.yearsOfExperience,
    fromWork: false,
  }))

  for (const work of application.resume.workExperiences) {
    for (const technology of work.technologies) {
      entries.push({
        name: technology,
        proficiency: null,
        years: null,
        fromWork: true,
      })
    }
  }

  return entries
}

function matchQuality(match: SkillPoolEntry | null) {
  if (!match) return 0
  if (match.proficiency) {
    const depth = Math.min(0.12, (match.years ?? 0) * 0.015)
    return Math.min(1, PROFICIENCY_QUALITY[match.proficiency] + depth)
  }
  return 0.6
}

function toMatchedSkill(required: string, match: SkillPoolEntry): MatchedSkill {
  return {
    required,
    matchedAs: match.name,
    proficiency: match.proficiency,
    years: match.years,
    fromWork: match.fromWork,
  }
}

/**
 * Total experience uses the resume timeline where possible, but never lets a
 * listed skill claim more years than the work history can support.
 */
export function yearsOfExperience(application: EmployerApplication) {
  const starts = application.resume.workExperiences.map((work) => new Date(work.startDate))
  const ends = application.resume.workExperiences.map((work) =>
    work.endDate ? new Date(work.endDate) : new Date(DEMO_NOW),
  )

  const timelineYears = starts.length
    ? Math.max(0, (Math.max(...ends.map(Number)) - Math.min(...starts.map(Number))) / 31_557_600_000)
    : 0
  const skillYears = Math.max(
    0,
    ...application.resume.skills.map((skill) => skill.yearsOfExperience),
  )

  return Math.round(Math.max(timelineYears, skillYears) * 10) / 10
}

function relevantRolesFor(
  application: EmployerApplication,
  rubric: ScreeningRubric,
) {
  return application.resume.workExperiences.filter((work) => {
    const haystack = `${work.position} ${work.description} ${work.technologies.join(' ')}`
    return rubric.relevanceKeywords.some((keyword) => includesWholePhrase(haystack, keyword))
  })
}

function educationSignal(application: EmployerApplication, rubric: ScreeningRubric) {
  const entry = application.resume.educations[0]
  if (!entry) return 35

  const field = `${entry.degree} ${entry.fieldOfStudy}`
  const isDesignRole = rubric.jobId === 12
  let signal = 70

  if (isDesignRole) {
    if (/(design|interaction|hci|human computer|communication design|industrial)/i.test(field)) {
      signal = 94
    } else if (/(computer|software|engineering|technology|science)/i.test(field)) {
      signal = 78
    }
  } else if (/(computer|software|engineering|information technology|data science)/i.test(field)) {
    signal = 92
  } else if (/(mathematics|physics|science)/i.test(field)) {
    signal = 84
  }

  if (/m\.?des|m\.?sc|m\.?s\.?|master|ph\.?d/i.test(entry.degree)) signal += 4

  return Math.max(0, Math.min(100, signal))
}

function experienceSignal(
  years: number,
  minYears: number,
  relevantRoles: ResumeWorkExperience[],
) {
  const ratio = minYears > 0 ? Math.min(1, years / minYears) : 1
  const gap = Math.max(0, minYears - years)
  let signal = 35 + ratio * 45
  if (relevantRoles.length > 0) signal += 10
  signal += Math.min(10, Math.max(0, years - minYears) * 2)
  signal -= Math.min(18, gap * 5)

  return Math.max(0, Math.min(100, Math.round(signal)))
}

function listSentence(values: string[]) {
  if (values.length <= 1) return values[0] ?? ''
  if (values.length === 2) return `${values[0]} and ${values[1]}`
  return `${values.slice(0, -1).join(', ')}, and ${values[values.length - 1]}`
}

export function buildEvidence(
  application: EmployerApplication,
  rubric: ScreeningRubric,
): ScreeningEvidence {
  const pool = buildSkillPool(application)
  const requiredMatches = rubric.requiredSkills.map((required) => {
    const match = matchSkill(required, pool)
    return match ? { required, match } : null
  })
  const matchedSkills = requiredMatches
    .filter((item): item is { required: string; match: SkillPoolEntry } => Boolean(item))
    .map(({ required, match }) => toMatchedSkill(required, match))
  const missingSkills = requiredMatches.flatMap((item, index) =>
    item === null ? [rubric.requiredSkills[index]] : [],
  )

  const preferredMatches = rubric.preferredSkills
    .map((required) => {
      const match = matchSkill(required, pool)
      return match ? { required, match } : null
    })
    .filter((item): item is { required: string; match: SkillPoolEntry } => Boolean(item))
    .map(({ required, match }) => toMatchedSkill(required, match))
  const preferredRequiredSet = new Set(matchedSkills.map((skill) => skill.required))
  const matchedPreferred = preferredMatches.filter(
    (skill) => !preferredRequiredSet.has(skill.required),
  )
  const matchedPreferredSet = new Set(matchedPreferred.map((skill) => skill.required))
  const missingPreferred = rubric.preferredSkills.filter(
    (skill) => !matchedPreferredSet.has(skill),
  )

  const coverage =
    rubric.requiredSkills.length > 0
      ? matchedSkills.length / rubric.requiredSkills.length
      : 0
  const coreQuality =
    rubric.requiredSkills.length > 0
      ? requiredMatches.reduce(
          (total, item) => total + matchQuality(item?.match ?? null),
          0,
        ) / rubric.requiredSkills.length
      : 0
  const niceCoverage =
    rubric.preferredSkills.length > 0
      ? matchedPreferred.length / rubric.preferredSkills.length
      : 0
  const skills = Math.max(
    0,
    Math.min(100, Math.round(18 + coverage * 52 + coreQuality * 20 + niceCoverage * 10)),
  )

  const yearsExperience = yearsOfExperience(application)
  const relevantRoles = relevantRolesFor(application, rubric)
  const experience = experienceSignal(yearsExperience, rubric.minYears, relevantRoles)
  const education = educationSignal(application, rubric)
  const currentRole =
    application.resume.workExperiences.find((work) => work.isCurrentJob) ??
    application.resume.workExperiences[0] ??
    null
  const educationEntry = application.resume.educations[0]

  const strengths: string[] = []
  if (matchedSkills.length > 0) {
    strengths.push(
      `${matchedSkills.length} of ${rubric.requiredSkills.length} must-have skills are present${
        matchedSkills.length > 0
          ? `, including ${listSentence(
              matchedSkills.slice(0, 2).map((skill) => skill.required),
            )}`
          : ''
      }.`,
    )
  }
  if (matchedPreferred.length > 0) {
    strengths.push(`Also brings ${listSentence(matchedPreferred.map((skill) => skill.required))}.`)
  }
  if (yearsExperience >= rubric.minYears && rubric.minYears > 0) {
    strengths.push(
      `${formatYears(yearsExperience)} years of experience clears the ${rubric.minYears}-year bar.`,
    )
  }
  if (currentRole && relevantRoles.length > 0) {
    strengths.push(
      `The current ${currentRole.position} role at ${currentRole.companyName} is in the role’s lane.`,
    )
  }

  const watchouts: string[] = []
  if (missingSkills.length > 0) {
    watchouts.push(`No ${listSentence(missingSkills)} in the supplied profile.`)
  }
  if (yearsExperience < rubric.minYears) {
    watchouts.push(
      `${formatYears(yearsExperience)} years against a ${rubric.minYears}-year minimum.`,
    )
  }
  if (rubric.preferredSkills.length > 0 && matchedPreferred.length === 0) {
    watchouts.push(`None of the preferred skills (${listSentence(rubric.preferredSkills)}) appear.`)
  }
  if (relevantRoles.length === 0) {
    watchouts.push('No clearly related role title appears in the work history.')
  }
  if (strengths.length === 0) {
    strengths.push('The profile has adjacent signals worth reading in context.')
  }
  if (watchouts.length === 0) {
    watchouts.push('No material gaps found in the supplied resume. Still make the human read.')
  }

  return {
    rawSignals: { skills, experience, education },
    matchedSkills,
    missingSkills,
    matchedPreferred,
    missingPreferred,
    yearsExperience,
    relevantRoles,
    currentRole,
    educationLabel: educationEntry
      ? `${educationEntry.degree}, ${educationEntry.fieldOfStudy} · ${educationEntry.institutionName}`
      : null,
    strengths,
    watchouts,
  }
}

function alignSignalsToScore(
  rawSignals: ScreeningSignals,
  weights: ScreeningSignals,
  score: number,
): ScreeningSignals {
  const weighted = weightedScore(rawSignals, weights)
  if (weighted <= 0) return { ...rawSignals }

  const factor = score / weighted
  return {
    skills: clampSignal(Math.round(rawSignals.skills * factor)),
    experience: clampSignal(Math.round(rawSignals.experience * factor)),
    education: clampSignal(Math.round(rawSignals.education * factor)),
  }
}

function clampSignal(value: number) {
  return Math.max(0, Math.min(100, value))
}

export function weightedScore(signals: ScreeningSignals, weights: ScreeningSignals) {
  return Math.round(
    (signals.skills * weights.skills +
      signals.experience * weights.experience +
      signals.education * weights.education) /
      100,
  )
}

export function statusForScore(score: number, autoShortlistThreshold: number): AiShortListStatus {
  if (score >= autoShortlistThreshold) return 'AUTO_SHORTLISTED'
  if (score >= REVIEW_THRESHOLD) return 'REVIEW_RECOMMENDED'
  if (score >= PENDING_THRESHOLD) return 'PENDING_REVIEW'
  return 'LOW_MATCH'
}

export function scoreApplication(application: EmployerApplication, rubric: ScreeningRubric) {
  const evidence = buildEvidence(application, rubric)
  const score = weightedScore(evidence.rawSignals, rubric.weights)

  return {
    score,
    signals: evidence.rawSignals,
    status: statusForScore(score, rubric.autoShortlistThreshold),
  }
}

export function createScreeningRecord(
  application: EmployerApplication,
  rubric: ScreeningRubric,
  scoredAt: string,
  previous?: ScreeningRecord,
): ScreeningRecord {
  const result = scoreApplication(application, rubric)
  return {
    applicationId: application.id,
    ...result,
    screenedAt: scoredAt,
    decision: previous?.decision ?? null,
    decidedAt: previous?.decidedAt ?? null,
  }
}

export function buildInitialScreeningRecords(
  rubrics: Record<number, ScreeningRubric> = SCREENING_RUBRICS,
): ScreeningRecord[] {
  return APPLICATIONS.flatMap<ScreeningRecord>((application) => {
    const rubric = rubrics[application.job.id]
    if (!rubric) return []

    const seedScore = application.screening.aiScore
    if (seedScore === null) {
      return [
        {
          applicationId: application.id,
          score: null,
          status: 'NOT_SCREENED',
          signals: null,
          screenedAt: null,
          decision: null,
          decidedAt: null,
        } satisfies ScreeningRecord,
      ]
    }

    const evidence = buildEvidence(application, rubric)
    return [
      {
        applicationId: application.id,
        score: seedScore,
        status: application.screening.aiShortListStatus,
        signals: alignSignalsToScore(evidence.rawSignals, rubric.weights, seedScore),
        screenedAt: SEED_SCREENING_RUN_AT,
        decision: null,
        decidedAt: null,
      } satisfies ScreeningRecord,
    ]
  })
}

export function screeningNarrative(
  record: ScreeningRecord,
  evidence: ScreeningEvidence,
  rubric: ScreeningRubric,
) {
  const matched = evidence.matchedSkills.length
  const total = rubric.requiredSkills.length
  const missing = evidence.missingSkills
  const years = formatYears(evidence.yearsExperience)

  if (record.score === null) {
    return `No score has been produced for this application yet. The evidence preview shows what the ${
      rubric.requiredSkills.length
    }-skill rubric will weigh: ${matched} must-haves are already visible on the resume, and ${years} years of experience is claimed.`
  }

  if (record.status === 'AUTO_SHORTLISTED') {
    return `${matched} of ${total} must-have skills are present, and ${years} years of experience carries the profile. The model put this in the auto-shortlist band — still read the evidence before you move the application.`
  }

  if (record.status === 'REVIEW_RECOMMENDED') {
    return missing.length > 0
      ? `${matched} of ${total} must-have skills are present. The open question is ${listSentence(
          missing,
        )}. The model recommends a human read, not a rejection.`
      : `All ${total} must-have skills are present, but the overall evidence sits below the auto-shortlist line. The model recommends a human read, not a rejection.`
  }

  if (record.status === 'PENDING_REVIEW') {
    return missing.length > 0
      ? `${matched} of ${total} must-have skills are present, and the score sits below the review line. The missing ${listSentence(
          missing,
        )} is the biggest gap. Treat this as a prompt to check context.`
      : `All ${total} must-have skills are present, but the overall evidence sits below the review line. A human read can decide whether context closes the gap.`
  }

  return `The profile clears ${matched} of ${total} must-haves and sits below the review bar. ${
    missing.length > 0
      ? `No ${listSentence(missing)} in the supplied resume.`
      : 'The supplied evidence is thin.'
  } A low score is a signal, not a decision.`
}

export function formatYears(years: number) {
  return Number.isInteger(years) ? String(years) : years.toFixed(1)
}

export function formatSkillDepth(skill: MatchedSkill) {
  if (!skill.proficiency) return 'In work history'
  const years = skill.years ? `${formatYears(skill.years)} yrs` : null
  const proficiency = `${skill.proficiency.charAt(0)}${skill.proficiency.slice(1).toLowerCase()}`
  return years ? `${proficiency} · ${years}` : proficiency
}

export function emptyScreeningCounts(): Record<AiShortListStatus, number> {
  return {
    NOT_SCREENED: 0,
    AUTO_SHORTLISTED: 0,
    REVIEW_RECOMMENDED: 0,
    PENDING_REVIEW: 0,
    LOW_MATCH: 0,
  }
}

export function countScreeningStatuses(records: ScreeningRecord[]) {
  const counts = emptyScreeningCounts()
  for (const record of records) counts[record.status] += 1
  return counts
}

export function needsHumanCall(status: AiShortListStatus) {
  return (
    status === 'REVIEW_RECOMMENDED' ||
    status === 'PENDING_REVIEW' ||
    status === 'NOT_SCREENED'
  )
}

export function applicationName(application: EmployerApplication) {
  return `${application.candidate.firstName} ${application.candidate.lastName}`
}

export function statusRank(status: AiShortListStatus) {
  if (status === 'REVIEW_RECOMMENDED') return 0
  if (status === 'PENDING_REVIEW') return 1
  if (status === 'NOT_SCREENED') return 2
  if (status === 'AUTO_SHORTLISTED') return 3
  return 4
}
