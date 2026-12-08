import { EMPLOYER } from '../dashboard/data'
import type { ApplicationScreening, ApplicationStatus } from '../dashboard/data'

export type { ApplicationScreening, ApplicationStatus }
export {
  AI_SHORTLIST_STATUS_LABEL,
  APPLICATION_STATUS_LABEL,
  APPLICATION_STATUS_TONE,
} from '../dashboard/data'

/**
 * Seeded employer inbox.
 *
 * The shapes follow application-service through the gateway:
 *   list     → GET /api/companies/{companyId}/applications
 *   detail   → GET /api/companies/{companyId}/applications/{applicationId}
 *   star     → POST /api/companies/{companyId}/applications/{applicationId}/star
 *   unstar   → POST /api/companies/{companyId}/applications/{applicationId}/unstar
 *   status   → POST /api/companies/{companyId}/applications/{applicationId}/status?status=…
 *   notes    → GET / POST / DELETE /api/applications/{applicationId}/notes
 *
 * Candidate names, resumes, and notes resolve through application-service's
 * service clients in the real flow. The local list keeps those joins in one
 * object so the screen can be driven without an auth/company context yet.
 * Notes are private to their author — the service filters by `X-User-Id` — so
 * every seeded note belongs to the signed-in hiring manager below.
 */

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'INTERNSHIP'
  | 'TEMPORARY'
  | 'FREELANCE'

export type WorkMode = 'ON_SITE' | 'HYBRID' | 'REMOTE'

export type ProficiencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'

export const EMPLOYMENT_TYPE_LABEL: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  TEMPORARY: 'Temporary',
  FREELANCE: 'Freelance',
}

export const WORK_MODE_LABEL: Record<WorkMode, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

export const PROFICIENCY_LABEL: Record<ProficiencyLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  EXPERT: 'Expert',
}

/** Mirrors `CandidateSummaryResponse` (user-service via the resume client). */
export interface CandidateSummary {
  id: number
  firstName: string
  middleName: string | null
  lastName: string
  email: string
  phoneNumber: string | null
  profilePictureUrl: string | null
}

/** Mirrors `CompanySummaryResponse`. */
export interface CompanySummary {
  id: number
  name: string
  slug: string
  logoUrl: string | null
  industryType: 'TECHNOLOGY'
}

/** Mirrors `JobSummaryResponse`. */
export interface JobSummary {
  id: number
  companyId: number
  title: string
  slug: string
  employmentType: EmploymentType
  workMode: WorkMode
}

/** The resume-service address embedded in `PersonalInfoResponse`. */
export interface ResumeAddress {
  address: string
  city: string
  state: string
  country: string
  zipCode: string
}

/** The fields of `PersonalInfoResponse` this screen reads. */
export interface ResumePersonalInfo {
  firstName: string
  middleName: string | null
  lastName: string
  headline: string
  email: string
  phone: string
  presentAddress: ResumeAddress
  linkedInUrl: string
  githubUrl: string
  portfolioUrl: string
  websiteUrl: string
}

export interface ResumeWorkExperience {
  id: string
  companyName: string
  position: string
  employmentType: EmploymentType
  city: string
  state: string
  country: string
  startDate: string
  endDate: string | null
  isCurrentJob: boolean
  description: string
  technologies: string[]
}

export interface ResumeEducation {
  id: string
  institutionName: string
  degree: string
  fieldOfStudy: string
  grade: string
  startDate: string
  endDate: string
  isCurrentlyStudying: boolean
}

export interface ResumeSkill {
  id: string
  skillName: string
  proficiencyLevel: ProficiencyLevel
  yearsOfExperience: number
}

/** The `ResumeSummaryResponse` fields the employer needs to read a candidate. */
export interface ResumeSummary {
  id: string
  candidateId: number
  title: string
  personalInfo: ResumePersonalInfo
  summary: string
  workExperiences: ResumeWorkExperience[]
  educations: ResumeEducation[]
  skills: ResumeSkill[]
}

/** Mirrors `ApplicationNoteResponse`; only the current author's notes arrive. */
export interface ApplicationNote {
  id: number
  addedByUserId: number
  content: string
  createdAt: string
}

/** Mirrors `WithdrawalResponse`. */
export interface Withdrawal {
  withdrawnReason: string | null
  withdrawnAt: string
}

/** Mirrors `ApplicationResponse` for a company-scoped application. */
export interface EmployerApplication {
  id: number
  candidate: CandidateSummary
  employerId: number
  company: CompanySummary
  job: JobSummary
  resume: ResumeSummary
  coverLetter: string | null
  expectedSalary: number
  availableFrom: string
  status: ApplicationStatus
  isStarred: boolean
  notes: ApplicationNote[]
  withdrawal: Withdrawal | null
  appliedAt: string
  updatedAt: string
  screening: ApplicationScreening
}

/** The signed-in employer. Notes are filtered to this author by the service. */
export const REVIEWER = {
  id: 1001,
  name: `${EMPLOYER.user.firstName} ${EMPLOYER.user.lastName}`,
  initials: EMPLOYER.user.initials,
  role: EMPLOYER.user.role,
} as const

/**
 * Fixed "now" for the seeded inbox. Local status moves and notes should sit
 * inside the demo timeline rather than jumping a year past the seeded dates.
 */
export const DEMO_NOW = '2025-12-05T18:30:00Z'

export const COMPANY: CompanySummary = {
  id: EMPLOYER.company.id,
  name: EMPLOYER.company.name,
  slug: 'zosh-technologies',
  logoUrl: null,
  industryType: 'TECHNOLOGY',
}

export const JOBS = {
  backend: {
    id: 11,
    companyId: COMPANY.id,
    title: 'Senior Backend Engineer',
    slug: 'senior-backend-engineer',
    employmentType: 'FULL_TIME',
    workMode: 'HYBRID',
  },
  product: {
    id: 12,
    companyId: COMPANY.id,
    title: 'Product Designer',
    slug: 'product-designer',
    employmentType: 'FULL_TIME',
    workMode: 'REMOTE',
  },
  frontend: {
    id: 13,
    companyId: COMPANY.id,
    title: 'Frontend Engineer',
    slug: 'frontend-engineer',
    employmentType: 'FULL_TIME',
    workMode: 'HYBRID',
  },
  devops: {
    id: 14,
    companyId: COMPANY.id,
    title: 'DevOps Engineer',
    slug: 'devops-engineer',
    employmentType: 'FULL_TIME',
    workMode: 'REMOTE',
  },
} satisfies Record<string, JobSummary>

export const JOB_OPTIONS = Object.values(JOBS).sort((a, b) => a.title.localeCompare(b.title))

type WorkSeed = Omit<ResumeWorkExperience, 'id'>
type EducationSeed = Omit<ResumeEducation, 'id'>
type SkillSeed = Omit<ResumeSkill, 'id'>

interface NoteSeed {
  content: string
  createdAt: string
}

interface ApplicationSeed {
  id: number
  candidateId: number
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  state: string
  country: string
  job: keyof typeof JOBS
  status: ApplicationStatus
  score: number | null
  isStarred?: boolean
  appliedAt: string
  updatedAt: string
  headline: string
  summary: string
  coverLetter: string | null
  expectedSalary: number
  availableFrom: string
  work: WorkSeed[]
  education: EducationSeed[]
  skills: SkillSeed[]
  links?: {
    linkedin?: string
    github?: string
    portfolio?: string
  }
  notes?: NoteSeed[]
  withdrawalReason?: string
  withdrawalAt?: string
}

function role(
  companyName: string,
  position: string,
  startDate: string,
  endDate: string | null,
  description: string,
  technologies: string[],
  employmentType: EmploymentType = 'FULL_TIME',
  city = 'Austin',
  state = 'TX',
  country = 'USA',
): WorkSeed {
  return {
    companyName,
    position,
    employmentType,
    city,
    state,
    country,
    startDate,
    endDate,
    isCurrentJob: endDate === null,
    description,
    technologies,
  }
}

function education(
  institutionName: string,
  degree: string,
  fieldOfStudy: string,
  startDate: string,
  endDate: string,
  grade = '',
): EducationSeed {
  return {
    institutionName,
    degree,
    fieldOfStudy,
    grade,
    startDate,
    endDate,
    isCurrentlyStudying: false,
  }
}

function skill(
  skillName: string,
  proficiencyLevel: ProficiencyLevel,
  yearsOfExperience: number,
): SkillSeed {
  return { skillName, proficiencyLevel, yearsOfExperience }
}

function makeApplication(seed: ApplicationSeed): EmployerApplication {
  const job = JOBS[seed.job]
  const resumeId = `resume-${seed.candidateId}`

  return {
    id: seed.id,
    candidate: {
      id: seed.candidateId,
      firstName: seed.firstName,
      middleName: null,
      lastName: seed.lastName,
      email: seed.email,
      phoneNumber: seed.phone,
      profilePictureUrl: null,
    },
    employerId: REVIEWER.id,
    company: COMPANY,
    job,
    resume: {
      id: resumeId,
      candidateId: seed.candidateId,
      title: `${seed.firstName} ${seed.lastName} — Resume`,
      personalInfo: {
        firstName: seed.firstName,
        middleName: null,
        lastName: seed.lastName,
        headline: seed.headline,
        email: seed.email,
        phone: seed.phone,
        presentAddress: {
          address: '',
          city: seed.city,
          state: seed.state,
          country: seed.country,
          zipCode: '',
        },
        linkedInUrl: seed.links?.linkedin ?? '',
        githubUrl: seed.links?.github ?? '',
        portfolioUrl: seed.links?.portfolio ?? '',
        websiteUrl: '',
      },
      summary: seed.summary,
      workExperiences: seed.work.map((item, index) => ({
        ...item,
        id: `${resumeId}-work-${index + 1}`,
      })),
      educations: seed.education.map((item, index) => ({
        ...item,
        id: `${resumeId}-education-${index + 1}`,
      })),
      skills: seed.skills.map((item, index) => ({
        ...item,
        id: `${resumeId}-skill-${index + 1}`,
      })),
    },
    coverLetter: seed.coverLetter,
    expectedSalary: seed.expectedSalary,
    availableFrom: seed.availableFrom,
    status: seed.status,
    isStarred: seed.isStarred ?? false,
    notes: (seed.notes ?? []).map((note, index) => ({
      id: seed.id * 100 + index + 1,
      addedByUserId: REVIEWER.id,
      content: note.content,
      createdAt: note.createdAt,
    })),
    withdrawal: seed.withdrawalReason
      ? {
          withdrawnReason: seed.withdrawalReason,
          withdrawnAt: seed.withdrawalAt ?? seed.updatedAt,
        }
      : null,
    appliedAt: seed.appliedAt,
    updatedAt: seed.updatedAt,
    screening: {
      aiShortListStatus:
        seed.score === null
          ? 'NOT_SCREENED'
          : seed.score >= 85
            ? 'AUTO_SHORTLISTED'
            : seed.score >= 70
              ? 'REVIEW_RECOMMENDED'
              : seed.score >= 50
                ? 'PENDING_REVIEW'
                : 'LOW_MATCH',
      aiScore: seed.score,
    },
  }
}

export const APPLICATIONS: EmployerApplication[] = [
  makeApplication({
    id: 9101,
    candidateId: 201,
    firstName: 'Ayesha',
    lastName: 'Rahman',
    email: 'ayesha.rahman@example.com',
    phone: '+1 (512) 555-0142',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'REVIEWING',
    score: 92,
    isStarred: true,
    appliedAt: '2025-12-02T10:42:00Z',
    updatedAt: '2025-12-03T09:10:00Z',
    headline: 'Senior backend engineer — distributed systems & payments',
    summary:
      'Backend engineer with seven years building payment and fulfillment services that stay calm under load. Led a Kafka migration for a high-volume checkout platform and mentors engineers on service boundaries and observability.',
    coverLetter:
      'I’ve spent the last seven years building payment and fulfillment services that stay boring under load. At Lumen I led the move from a single Postgres write path to an event-driven pipeline on Kafka, cutting p95 checkout latency by 38%. I’d love to do the same kind of systems work for Zosh.',
    expectedSalary: 155000,
    availableFrom: '2026-01-05',
    work: [
      role(
        'Lumen Retail',
        'Staff Backend Engineer',
        '2023-03-01',
        null,
        'Led the event-driven migration for checkout and fulfillment services. Owned reliability for a platform handling 2.4M orders a month.',
        ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL'],
      ),
      role(
        'Northwind Systems',
        'Senior Software Engineer',
        '2020-01-01',
        '2023-02-28',
        'Built payment reconciliation services and introduced contract tests across four backend teams.',
        ['Java', 'AWS', 'PostgreSQL'],
        'FULL_TIME',
        'Remote',
        '',
        'USA',
      ),
    ],
    education: [
      education(
        'University of Texas at Austin',
        'B.Sc. Computer Science',
        'Computer Science',
        '2014-08-01',
        '2018-05-15',
        '3.8 / 4.0',
      ),
    ],
    skills: [
      skill('Java', 'EXPERT', 7),
      skill('Spring Boot', 'ADVANCED', 6),
      skill('PostgreSQL', 'ADVANCED', 7),
      skill('Apache Kafka', 'ADVANCED', 5),
      skill('AWS', 'INTERMEDIATE', 4),
      skill('Kubernetes', 'INTERMEDIATE', 3),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/ayesha-rahman',
      github: 'https://github.com/ayesharahman',
    },
    notes: [
      {
        content:
          'Strong system-design signal. Walked through the Kafka migration end to end and owned the trade-offs.',
        createdAt: '2025-12-03T08:15:00Z',
      },
      {
        content: 'Available in four weeks; salary expectation is inside the band. Worth a technical loop.',
        createdAt: '2025-12-03T09:10:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9102,
    candidateId: 202,
    firstName: 'Tanvir',
    lastName: 'Hasan',
    email: 'tanvir.hasan@example.com',
    phone: '+1 (512) 555-0188',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'product',
    status: 'PENDING',
    score: 78,
    appliedAt: '2025-12-02T09:15:00Z',
    updatedAt: '2025-12-02T09:15:00Z',
    headline: 'Product designer — design systems & B2B workflows',
    summary:
      'Product designer with five years shaping operational tools and the systems behind them. Comfortable moving from research to high-fidelity flows and partnering closely with engineering.',
    coverLetter:
      'I design B2B workflows that make complex work feel obvious. Most recently I rebuilt a logistics console used by 4,000 operators and cut support tickets on the dispatch flow by a third. I’m drawn to Zosh because the product surface is technical and the problems are real.',
    expectedSalary: 128000,
    availableFrom: '2026-01-19',
    work: [
      role(
        'Ambertech',
        'Senior Product Designer',
        '2022-04-01',
        null,
        'Owned the dispatch and fleet-management experience. Rebuilt the operator console and introduced a shared pattern library.',
        ['Figma', 'Design systems', 'Prototyping'],
      ),
      role(
        'Fieldstone Studio',
        'Product Designer',
        '2019-06-01',
        '2022-03-31',
        'Designed internal tools for logistics and field-service clients, from discovery through delivery.',
        ['Figma', 'User research', 'Design systems'],
        'FULL_TIME',
        'Remote',
        '',
        'USA',
      ),
    ],
    education: [
      education(
        'Rhode Island School of Design',
        'B.F.A. Graphic Design',
        'Graphic Design',
        '2015-08-01',
        '2019-05-15',
      ),
    ],
    skills: [
      skill('Figma', 'EXPERT', 5),
      skill('Design systems', 'ADVANCED', 4),
      skill('Prototyping', 'ADVANCED', 5),
      skill('User research', 'INTERMEDIATE', 3),
      skill('Accessibility', 'INTERMEDIATE', 3),
    ],
    links: {
      portfolio: 'https://tanvirhasan.design',
      linkedin: 'https://www.linkedin.com/in/tanvirhasan',
    },
  }),
  makeApplication({
    id: 9103,
    candidateId: 203,
    firstName: 'Mira',
    lastName: 'Chowdhury',
    email: 'mira.chowdhury@example.com',
    phone: '+1 (737) 555-0114',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'frontend',
    status: 'SHORTLISTED',
    score: 84,
    appliedAt: '2025-12-01T16:38:00Z',
    updatedAt: '2025-12-03T11:20:00Z',
    headline: 'Frontend engineer — React, TypeScript, accessible interfaces',
    summary:
      'Frontend engineer with six years building complex B2B interfaces. Led React migrations, maintained a shared component library, and cares deeply about accessible interaction design.',
    coverLetter:
      'I’m a frontend engineer who cares about the seam between design and implementation. I’ve led React migrations, built accessible component libraries, and spent a lot of time making complex forms feel calm. Zosh’s product roadmap is exactly the kind of work I want to be doing.',
    expectedSalary: 138000,
    availableFrom: '2026-02-02',
    work: [
      role(
        'Greenfield Labs',
        'Frontend Lead',
        '2023-01-01',
        null,
        'Lead four engineers across a design-system rebuild and the migration of a legacy dashboard to React and TypeScript.',
        ['React', 'TypeScript', 'Design systems', 'Vitest'],
      ),
      role(
        'Bluepeak',
        'React Engineer',
        '2019-03-01',
        '2022-12-31',
        'Built customer-facing account and billing flows, with a focus on accessible forms and resilient state.',
        ['React', 'TypeScript', 'Storybook'],
        'FULL_TIME',
        'Remote',
        '',
        'USA',
      ),
    ],
    education: [
      education(
        'New York University',
        'B.Sc. Computer Science',
        'Computer Science',
        '2014-09-01',
        '2018-05-20',
        '3.7 / 4.0',
      ),
    ],
    skills: [
      skill('React', 'EXPERT', 6),
      skill('TypeScript', 'ADVANCED', 5),
      skill('Next.js', 'ADVANCED', 4),
      skill('Accessibility', 'ADVANCED', 5),
      skill('Testing Library', 'ADVANCED', 4),
      skill('Design systems', 'INTERMEDIATE', 3),
    ],
    links: {
      github: 'https://github.com/mirachowdhury',
      portfolio: 'https://mirachowdhury.dev',
    },
    notes: [
      {
        content: 'Good React fundamentals and a clear accessibility point of view. Pairing exercise next.',
        createdAt: '2025-12-03T11:20:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9104,
    candidateId: 204,
    firstName: 'Rafi',
    lastName: 'Ahmed',
    email: 'rafi.ahmed@example.com',
    phone: '+1 (512) 555-0173',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'frontend',
    status: 'INTERVIEW_SCHEDULED',
    score: 88,
    isStarred: true,
    appliedAt: '2025-12-01T14:07:00Z',
    updatedAt: '2025-12-04T10:05:00Z',
    headline: 'Principal frontend engineer — performance & design systems',
    summary:
      'Frontend engineer with eight years shipping product interfaces at scale. Known for performance work, pragmatic component systems, and coaching teams through complex migrations.',
    coverLetter:
      'I build fast, accessible interfaces and the systems that keep them consistent. At Northwind I led the performance work that took our dashboard’s interaction budget from 2.1s to under 800ms. I’m excited by Zosh’s mix of product depth and engineering craft.',
    expectedSalary: 168000,
    availableFrom: '2026-01-12',
    work: [
      role(
        'Northwind Systems',
        'Principal Frontend Engineer',
        '2021-06-01',
        null,
        'Owned frontend architecture for a multi-product suite. Cut interaction latency by 62% and introduced a shared design-system package.',
        ['React', 'TypeScript', 'Performance', 'Vite'],
      ),
      role(
        'Lumen Retail',
        'Senior UI Engineer',
        '2017-07-01',
        '2021-05-31',
        'Built checkout and account experiences, with an emphasis on resilient state and accessible interactions.',
        ['React', 'GraphQL', 'Cypress'],
      ),
    ],
    education: [
      education(
        'Georgia Institute of Technology',
        'B.Sc. Computer Engineering',
        'Computer Engineering',
        '2013-08-01',
        '2017-05-15',
      ),
    ],
    skills: [
      skill('React', 'EXPERT', 8),
      skill('TypeScript', 'EXPERT', 7),
      skill('Web performance', 'ADVANCED', 6),
      skill('Design systems', 'ADVANCED', 5),
      skill('GraphQL', 'ADVANCED', 5),
      skill('Vite', 'INTERMEDIATE', 3),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/rafiahmed',
      github: 'https://github.com/rafiahmed',
      portfolio: 'https://rafiahmed.dev',
    },
    notes: [
      {
        content: 'Portfolio is excellent. Ask about the design-system migration and how he handled adoption.',
        createdAt: '2025-12-04T10:05:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9105,
    candidateId: 205,
    firstName: 'Nusrat',
    lastName: 'Jahan',
    email: 'nusrat.jahan@example.com',
    phone: '+1 (512) 555-0159',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'PENDING',
    score: null,
    appliedAt: '2025-12-01T11:26:00Z',
    updatedAt: '2025-12-01T11:26:00Z',
    headline: 'Backend architect — event-driven platforms',
    summary:
      'Backend architect with nine years designing marketplace platforms. Deep experience with event-driven systems, multi-region data flows, and service ownership at scale.',
    coverLetter:
      'I’ve designed and operated backend platforms for high-volume marketplaces, including a multi-region event backbone handling 80M messages a day. I’m looking for a team where architecture is a product concern, not an afterthought.',
    expectedSalary: 172000,
    availableFrom: '2026-03-02',
    work: [
      role(
        'Northwind Systems',
        'Backend Architect',
        '2021-09-01',
        null,
        'Set the architecture for a multi-region marketplace platform and led the event backbone migration.',
        ['Java', 'Kafka', 'GCP', 'PostgreSQL'],
      ),
      role(
        'Greenfield Labs',
        'Senior Backend Engineer',
        '2017-02-01',
        '2021-08-31',
        'Built inventory and pricing services for a high-growth commerce platform.',
        ['Java', 'Spring Boot', 'MySQL'],
        'FULL_TIME',
        'Remote',
        '',
        'USA',
      ),
    ],
    education: [
      education(
        'Bangladesh University of Engineering and Technology',
        'B.Sc. Computer Science & Engineering',
        'Computer Science',
        '2011-01-01',
        '2015-06-30',
      ),
    ],
    skills: [
      skill('Java', 'EXPERT', 9),
      skill('Distributed systems', 'EXPERT', 8),
      skill('Apache Kafka', 'ADVANCED', 6),
      skill('PostgreSQL', 'ADVANCED', 8),
      skill('Google Cloud', 'ADVANCED', 5),
      skill('System design', 'EXPERT', 8),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/nusratjahan',
    },
  }),
  makeApplication({
    id: 9106,
    candidateId: 206,
    firstName: 'Sadia',
    lastName: 'Karim',
    email: 'sadia.karim@example.com',
    phone: '+1 (214) 555-0133',
    city: 'Dallas',
    state: 'TX',
    country: 'USA',
    job: 'product',
    status: 'PENDING',
    score: 61,
    appliedAt: '2025-11-30T17:52:00Z',
    updatedAt: '2025-11-30T17:52:00Z',
    headline: 'Product designer — UX writing & research',
    summary:
      'Product designer with three years designing internal tools and content-heavy workflows. Strong writer and researcher, early in her career but thoughtful about the whole service.',
    coverLetter:
      'I’m a product designer with a research-first approach and a soft spot for unglamorous operational tools. I’ve shipped design systems for two early-stage teams and enjoy turning messy workflows into clear, humane interfaces.',
    expectedSalary: 102000,
    availableFrom: '2026-01-05',
    work: [
      role(
        'Arcadia Media',
        'Product Designer',
        '2023-04-01',
        null,
        'Designed publishing and editorial workflows and introduced reusable content patterns.',
        ['Figma', 'UX writing', 'User research'],
      ),
      role(
        'Fieldstone Studio',
        'UI Designer',
        '2021-06-01',
        '2023-03-31',
        'Supported early-stage teams with interface design and design-system foundations.',
        ['Figma', 'Design systems', 'Prototyping'],
      ),
    ],
    education: [
      education(
        'Parsons School of Design',
        'B.F.A. Communication Design',
        'Communication Design',
        '2017-08-01',
        '2021-05-15',
      ),
    ],
    skills: [
      skill('Figma', 'ADVANCED', 3),
      skill('UX writing', 'ADVANCED', 3),
      skill('User research', 'INTERMEDIATE', 2),
      skill('Design systems', 'INTERMEDIATE', 2),
      skill('Prototyping', 'ADVANCED', 3),
    ],
    links: {
      portfolio: 'https://sadiakarim.design',
    },
  }),
  makeApplication({
    id: 9107,
    candidateId: 207,
    firstName: 'Imran',
    lastName: 'Hossain',
    email: 'imran.hossain@example.com',
    phone: '+1 (512) 555-0108',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'devops',
    status: 'REVIEWING',
    score: 54,
    appliedAt: '2025-11-30T09:04:00Z',
    updatedAt: '2025-12-01T13:12:00Z',
    headline: 'Site reliability engineer — Kubernetes & observability',
    summary:
      'Site reliability engineer with six years running Kubernetes platforms and building observability practices. Strong incident-response background, still growing into deeper platform architecture.',
    coverLetter:
      'I keep systems observable and on their feet. I’ve run Kubernetes platforms for fintech workloads, built Terraform modules that teams actually reuse, and led incident reviews that changed how we ship. I’d like to bring that reliability mindset to Zosh.',
    expectedSalary: 145000,
    availableFrom: '2026-01-26',
    work: [
      role(
        'Greenfield Labs',
        'Site Reliability Engineer',
        '2022-02-01',
        null,
        'Owned platform reliability for payment workloads and built the team’s observability stack.',
        ['Kubernetes', 'Terraform', 'AWS', 'Grafana'],
      ),
      role(
        'Ambertech',
        'DevOps Engineer',
        '2019-09-01',
        '2022-01-31',
        'Automated deployment pipelines and gradually moved services onto managed Kubernetes.',
        ['Docker', 'Jenkins', 'AWS'],
      ),
    ],
    education: [
      education(
        'University of Dhaka',
        'B.Sc. Computer Science & Engineering',
        'Computer Science',
        '2013-01-01',
        '2017-06-30',
      ),
    ],
    skills: [
      skill('Kubernetes', 'ADVANCED', 5),
      skill('Terraform', 'ADVANCED', 4),
      skill('AWS', 'ADVANCED', 6),
      skill('Observability', 'ADVANCED', 4),
      skill('Incident response', 'ADVANCED', 5),
      skill('Go', 'INTERMEDIATE', 3),
    ],
    links: {
      github: 'https://github.com/imranhossain',
      linkedin: 'https://www.linkedin.com/in/imranhossain',
    },
    notes: [
      {
        content: 'Kubernetes depth is below the bar for the platform work. Check infrastructure breadth before deciding.',
        createdAt: '2025-12-01T13:12:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9108,
    candidateId: 208,
    firstName: 'Tania',
    lastName: 'Sultana',
    email: 'tania.sultana@example.com',
    phone: '+1 (469) 555-0181',
    city: 'Dallas',
    state: 'TX',
    country: 'USA',
    job: 'devops',
    status: 'REJECTED',
    score: 47,
    appliedAt: '2025-11-29T15:47:00Z',
    updatedAt: '2025-12-02T09:35:00Z',
    headline: 'Cloud engineer — AWS & CI/CD',
    summary:
      'Cloud engineer with four years automating AWS infrastructure and deployment pipelines. Comfortable in production, with room to grow into platform-level design.',
    coverLetter:
      'I’m a cloud engineer focused on deployment pipelines and infrastructure as code. I’ve helped two teams move from manual releases to weekly delivery, and I’m continuing to deepen my Kubernetes and platform engineering work.',
    expectedSalary: 118000,
    availableFrom: '2026-01-05',
    work: [
      role(
        'Bluepeak',
        'Cloud Engineer',
        '2022-03-01',
        null,
        'Built deployment pipelines and managed AWS environments for customer-facing services.',
        ['AWS', 'Docker', 'GitHub Actions'],
      ),
      role(
        'Ambertech',
        'Systems Administrator',
        '2020-01-01',
        '2022-02-28',
        'Maintained Linux infrastructure and moved repeatable operations into code.',
        ['Linux', 'Jenkins', 'Terraform'],
      ),
    ],
    education: [
      education(
        'University of Chittagong',
        'B.Sc. Computer Science & Engineering',
        'Computer Science',
        '2015-01-01',
        '2019-06-30',
      ),
    ],
    skills: [
      skill('AWS', 'ADVANCED', 4),
      skill('Docker', 'ADVANCED', 3),
      skill('Terraform', 'INTERMEDIATE', 2),
      skill('Kubernetes', 'BEGINNER', 1),
      skill('CI/CD', 'ADVANCED', 4),
    ],
    notes: [
      {
        content: 'Rejected — not enough Kubernetes depth for this role. Keep warm for a cloud-focused opening.',
        createdAt: '2025-12-02T09:35:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9109,
    candidateId: 209,
    firstName: 'Farah',
    lastName: 'Noor',
    email: 'farah.noor@example.com',
    phone: '+1 (512) 555-0166',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'SHORTLISTED',
    score: 89,
    appliedAt: '2025-11-29T10:20:00Z',
    updatedAt: '2025-12-02T14:05:00Z',
    headline: 'Senior backend engineer — Go, Kafka & data platforms',
    summary:
      'Backend engineer with six years building data-heavy services in Go and Java. Enjoys simplifying systems without losing their guarantees, and has owned services from design through on-call.',
    coverLetter:
      'I build data-heavy backend services with Go and Java. My favorite work is making a system simpler without losing its guarantees — the kind of change that makes the next engineer’s week easier. I’d love to work on Zosh’s core platform.',
    expectedSalary: 150000,
    availableFrom: '2026-01-20',
    work: [
      role(
        'Lumen Retail',
        'Senior Software Engineer',
        '2022-05-01',
        null,
        'Built the pricing and inventory event pipeline in Go and reduced reconciliation failures by 71%.',
        ['Go', 'Kafka', 'PostgreSQL', 'GCP'],
      ),
      role(
        'Northwind Systems',
        'Backend Engineer',
        '2019-08-01',
        '2022-04-30',
        'Owned settlement services and the internal tooling around them.',
        ['Java', 'Kafka', 'PostgreSQL'],
      ),
    ],
    education: [
      education(
        'University of Michigan',
        'B.Sc. Computer Science',
        'Computer Science',
        '2014-08-01',
        '2018-05-15',
        '3.9 / 4.0',
      ),
    ],
    skills: [
      skill('Go', 'EXPERT', 5),
      skill('Java', 'ADVANCED', 6),
      skill('Apache Kafka', 'ADVANCED', 5),
      skill('PostgreSQL', 'ADVANCED', 6),
      skill('Google Cloud', 'INTERMEDIATE', 3),
      skill('Data modeling', 'ADVANCED', 5),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/farah-noor',
      github: 'https://github.com/farahnoor',
    },
    notes: [
      {
        content: 'Strong systems thinker. Move to a technical loop with the platform team.',
        createdAt: '2025-12-02T14:05:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9110,
    candidateId: 210,
    firstName: 'Zayan',
    lastName: 'Malik',
    email: 'zayan.malik@example.com',
    phone: '+1 (512) 555-0120',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'product',
    status: 'HIRED',
    score: 93,
    isStarred: true,
    appliedAt: '2025-11-28T13:05:00Z',
    updatedAt: '2025-12-05T08:30:00Z',
    headline: 'Design lead — complex workflow products',
    summary:
      'Design lead with seven years shaping complex workflow products. Built a design practice from scratch and shipped tools used daily by operations teams.',
    coverLetter:
      'I lead design for complex workflow products and enjoy the space where research, systems thinking, and craft meet. I’ve built a design practice from scratch and shipped products used by operations teams every day. I’m excited to do that here.',
    expectedSalary: 175000,
    availableFrom: '2026-01-05',
    work: [
      role(
        'Greenfield Labs',
        'Design Lead',
        '2021-11-01',
        null,
        'Built the product design practice and led the redesign of the company’s core operations platform.',
        ['Design systems', 'Product strategy', 'User research'],
      ),
      role(
        'Arcadia Media',
        'Senior Product Designer',
        '2017-06-01',
        '2021-10-31',
        'Led discovery and design for editorial and advertising workflows.',
        ['Figma', 'Prototyping', 'User research'],
      ),
    ],
    education: [
      education(
        'Carnegie Mellon University',
        'M.Des. Interaction Design',
        'Interaction Design',
        '2015-08-01',
        '2017-05-15',
      ),
    ],
    skills: [
      skill('Design systems', 'EXPERT', 7),
      skill('User research', 'ADVANCED', 6),
      skill('Prototyping', 'ADVANCED', 7),
      skill('Product strategy', 'ADVANCED', 5),
      skill('Figma', 'EXPERT', 7),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/zayanmalik',
      portfolio: 'https://zayanmalik.com',
    },
    notes: [
      {
        content: 'Offer accepted — starts 5 Jan 2026. Handing the onboarding to people ops.',
        createdAt: '2025-12-05T08:30:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9111,
    candidateId: 211,
    firstName: 'Rohan',
    lastName: 'Das',
    email: 'rohan.das@example.com',
    phone: '+1 (512) 555-0195',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'frontend',
    status: 'PENDING',
    score: 77,
    appliedAt: '2025-11-28T08:42:00Z',
    updatedAt: '2025-11-28T08:42:00Z',
    headline: 'Frontend developer — React & design systems',
    summary:
      'Frontend developer with four years building React applications and reusable component systems. Cares about the details that make interfaces feel finished.',
    coverLetter:
      'I’m a frontend developer who likes the details: keyboard paths, loading states, and the moment a form stops feeling like a form. I’ve worked across React and design systems, and I’m looking for a team that cares about the whole surface.',
    expectedSalary: 124000,
    availableFrom: '2026-01-12',
    work: [
      role(
        'Bluepeak',
        'React Developer',
        '2022-07-01',
        null,
        'Built account-management flows and contributed to the shared component library.',
        ['React', 'TypeScript', 'Storybook'],
      ),
      role(
        'Lumen Retail',
        'Frontend Developer',
        '2021-01-01',
        '2022-06-30',
        'Maintained storefront pages and improved accessibility across the checkout path.',
        ['React', 'JavaScript', 'SCSS'],
      ),
    ],
    education: [
      education(
        'University of Texas at Dallas',
        'B.Sc. Computer Science',
        'Computer Science',
        '2016-08-01',
        '2020-05-15',
      ),
    ],
    skills: [
      skill('React', 'ADVANCED', 4),
      skill('TypeScript', 'INTERMEDIATE', 3),
      skill('CSS', 'ADVANCED', 4),
      skill('Accessibility', 'INTERMEDIATE', 3),
      skill('Storybook', 'INTERMEDIATE', 2),
    ],
    links: {
      github: 'https://github.com/rohandas',
      portfolio: 'https://rohandas.dev',
    },
  }),
  makeApplication({
    id: 9112,
    candidateId: 212,
    firstName: 'Priya',
    lastName: 'Sen',
    email: 'priya.sen@example.com',
    phone: '+1 (512) 555-0177',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'PENDING',
    score: null,
    appliedAt: '2025-11-27T16:10:00Z',
    updatedAt: '2025-11-27T16:10:00Z',
    headline: 'Staff backend engineer — Java & cloud',
    summary:
      'Staff backend engineer with eight years building and modernizing large Java services. Experienced in migrations, contract testing, and mentoring engineers through on-call.',
    coverLetter:
      'I’m a staff backend engineer with a bias for stable systems and clear interfaces. I’ve led migrations off shared databases, introduced contract testing, and mentored engineers through their first on-call rotations. I’d like to do the same at Zosh.',
    expectedSalary: 164000,
    availableFrom: '2026-02-16',
    work: [
      role(
        'Ambertech',
        'Staff Software Engineer',
        '2021-01-01',
        null,
        'Led the decomposition of a shared commerce database and introduced contract testing across teams.',
        ['Java', 'Spring Boot', 'PostgreSQL', 'AWS'],
      ),
      role(
        'Greenfield Labs',
        'Senior Backend Engineer',
        '2017-05-01',
        '2020-12-31',
        'Built order and inventory services and owned their production reliability.',
        ['Java', 'MySQL', 'Kafka'],
      ),
    ],
    education: [
      education(
        'Indian Institute of Technology Delhi',
        'B.Tech. Computer Science',
        'Computer Science',
        '2011-08-01',
        '2015-05-30',
      ),
    ],
    skills: [
      skill('Java', 'EXPERT', 8),
      skill('Spring Boot', 'EXPERT', 8),
      skill('PostgreSQL', 'ADVANCED', 7),
      skill('AWS', 'ADVANCED', 5),
      skill('Contract testing', 'ADVANCED', 4),
      skill('Mentoring', 'ADVANCED', 5),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/priyasen',
    },
  }),
  makeApplication({
    id: 9113,
    candidateId: 213,
    firstName: 'Arif',
    lastName: 'Chowdhury',
    email: 'arif.chowdhury@example.com',
    phone: '+1 (512) 555-0152',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'frontend',
    status: 'REVIEWING',
    score: 68,
    appliedAt: '2025-11-27T09:33:00Z',
    updatedAt: '2025-12-01T15:47:00Z',
    headline: 'Frontend engineer — React and accessibility',
    summary:
      'Frontend engineer with five years on large B2B products. Patient with legacy code, strong on accessibility, and looking to grow into frontend architecture.',
    coverLetter:
      'I build accessible React interfaces and enjoy the unglamorous work of making components resilient. I’ve spent the last three years on a large B2B product, pairing with designers and untangling state. I’d bring that patience to Zosh.',
    expectedSalary: 126000,
    availableFrom: '2026-01-19',
    work: [
      role(
        'Greenfield Labs',
        'Frontend Engineer',
        '2022-04-01',
        null,
        'Built data-heavy admin workflows and led the accessibility remediation for the core product.',
        ['React', 'TypeScript', 'Accessibility'],
      ),
      role(
        'Fieldstone Studio',
        'Web Developer',
        '2019-02-01',
        '2022-03-31',
        'Built marketing sites and small product interfaces for studio clients.',
        ['JavaScript', 'React', 'CSS'],
      ),
    ],
    education: [
      education(
        'University of Dhaka',
        'B.Sc. Computer Science & Engineering',
        'Computer Science',
        '2013-01-01',
        '2017-06-30',
      ),
    ],
    skills: [
      skill('React', 'ADVANCED', 5),
      skill('TypeScript', 'INTERMEDIATE', 4),
      skill('Accessibility', 'ADVANCED', 4),
      skill('CSS', 'ADVANCED', 5),
      skill('Jest', 'INTERMEDIATE', 3),
    ],
    links: {
      github: 'https://github.com/arifchowdhury',
    },
    notes: [
      {
        content: 'Good UI craft and a thoughtful accessibility story. Need a deeper systems conversation.',
        createdAt: '2025-12-01T15:47:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9114,
    candidateId: 214,
    firstName: 'Meherin',
    lastName: 'Khan',
    email: 'meherin.khan@example.com',
    phone: '+1 (512) 555-0148',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'product',
    status: 'WITHDRAWN',
    score: 82,
    appliedAt: '2025-11-26T14:21:00Z',
    updatedAt: '2025-11-27T09:00:00Z',
    headline: 'Senior product designer — research-led',
    summary:
      'Senior product designer with five years leading discovery for fintech and logistics products. Research-led, systems-minded, and comfortable in ambiguity.',
    coverLetter:
      'I’m a research-led product designer who likes to stay close to the people using the product. I’ve led discovery for fintech and logistics tools and helped teams turn findings into a roadmap. Zosh’s customer problems look like the right kind of messy.',
    expectedSalary: 142000,
    availableFrom: '2026-02-02',
    work: [
      role(
        'Northwind Systems',
        'Senior Product Designer',
        '2021-03-01',
        null,
        'Led discovery and product design for settlement and treasury workflows.',
        ['User research', 'Figma', 'Service design'],
      ),
      role(
        'Lumen Retail',
        'Product Designer',
        '2018-06-01',
        '2021-02-28',
        'Designed merchant onboarding and fulfillment experiences.',
        ['Figma', 'Prototyping', 'Design systems'],
      ),
    ],
    education: [
      education(
        'Rhode Island School of Design',
        'B.F.A. Industrial Design',
        'Industrial Design',
        '2014-08-01',
        '2018-05-15',
      ),
    ],
    skills: [
      skill('User research', 'EXPERT', 5),
      skill('Service design', 'ADVANCED', 4),
      skill('Figma', 'ADVANCED', 5),
      skill('Prototyping', 'ADVANCED', 5),
      skill('Workshop facilitation', 'ADVANCED', 4),
    ],
    links: {
      portfolio: 'https://meherinkhan.design',
    },
    withdrawalReason: 'Accepted another offer',
    withdrawalAt: '2025-11-27T09:00:00Z',
  }),
  makeApplication({
    id: 9115,
    candidateId: 215,
    firstName: 'Sabbir',
    lastName: 'Rahman',
    email: 'sabbir.rahman@example.com',
    phone: '+1 (512) 555-0186',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'REVIEWING',
    score: 73,
    appliedAt: '2025-11-26T11:05:00Z',
    updatedAt: '2025-11-30T12:42:00Z',
    headline: 'Backend engineer — payments & reliability',
    summary:
      'Backend engineer with seven years in payments and logistics. Strong production instincts and a growing interest in platform architecture.',
    coverLetter:
      'I’ve spent six years building backend systems in payments and logistics, mostly in Java and Go. I enjoy making reliability visible: clear SLOs, useful dashboards, and boring deploys. I’d like to help Zosh keep its platform dependable.',
    expectedSalary: 144000,
    availableFrom: '2026-01-12',
    work: [
      role(
        'Greenfield Labs',
        'Backend Engineer',
        '2021-08-01',
        null,
        'Owned payment retry and reconciliation services and improved on-call signal quality.',
        ['Java', 'Kafka', 'PostgreSQL'],
      ),
      role(
        'Lumen Retail',
        'Software Engineer',
        '2018-09-01',
        '2021-07-31',
        'Built order-management services for a growing commerce platform.',
        ['Java', 'Spring Boot', 'MySQL'],
      ),
    ],
    education: [
      education(
        'Bangladesh University of Engineering and Technology',
        'B.Sc. Computer Science & Engineering',
        'Computer Science',
        '2012-01-01',
        '2016-06-30',
      ),
    ],
    skills: [
      skill('Java', 'EXPERT', 7),
      skill('Spring Boot', 'ADVANCED', 6),
      skill('PostgreSQL', 'ADVANCED', 5),
      skill('Apache Kafka', 'INTERMEDIATE', 3),
      skill('Observability', 'ADVANCED', 4),
      skill('Go', 'INTERMEDIATE', 2),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/sabbirrahman',
    },
    notes: [
      {
        content: 'Solid production instincts. Need to test architecture judgment in the next round.',
        createdAt: '2025-11-30T12:42:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9116,
    candidateId: 216,
    firstName: 'Laila',
    lastName: 'Hossain',
    email: 'laila.hossain@example.com',
    phone: '+1 (512) 555-0199',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'frontend',
    status: 'INTERVIEW_SCHEDULED',
    score: 91,
    appliedAt: '2025-11-25T15:30:00Z',
    updatedAt: '2025-12-04T16:20:00Z',
    headline: 'Senior frontend engineer — accessible products',
    summary:
      'Senior frontend engineer with six years leading frontend architecture and design-system work across multi-product organizations. Cares about inclusive interactions and coaching.',
    coverLetter:
      'I care about accessible, fast product interfaces and the teams that build them. I’ve led frontend architecture for a design system used across four products and coached engineers on inclusive interaction patterns. Zosh’s product feels like a place where that work matters.',
    expectedSalary: 152000,
    availableFrom: '2026-01-26',
    work: [
      role(
        'Ambertech',
        'Senior Frontend Engineer',
        '2021-10-01',
        null,
        'Led frontend architecture for a shared design system used across four products.',
        ['React', 'TypeScript', 'Design systems', 'Accessibility'],
      ),
      role(
        'Northwind Systems',
        'Frontend Engineer',
        '2018-07-01',
        '2021-09-30',
        'Built complex reporting interfaces and improved keyboard navigation across the suite.',
        ['React', 'GraphQL', 'Jest'],
      ),
    ],
    education: [
      education(
        'University of Toronto',
        'B.Sc. Computer Science',
        'Computer Science',
        '2014-09-01',
        '2018-06-15',
      ),
    ],
    skills: [
      skill('React', 'EXPERT', 6),
      skill('TypeScript', 'ADVANCED', 5),
      skill('Design systems', 'ADVANCED', 5),
      skill('Accessibility', 'EXPERT', 5),
      skill('Mentoring', 'ADVANCED', 4),
      skill('GraphQL', 'INTERMEDIATE', 3),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/lailahossain',
      github: 'https://github.com/lailahossain',
    },
    notes: [
      {
        content: 'Very strong accessibility and systems depth. Interview panel should include a product partner.',
        createdAt: '2025-12-04T16:20:00Z',
      },
    ],
  }),
  makeApplication({
    id: 9117,
    candidateId: 217,
    firstName: 'Nabila',
    lastName: 'Islam',
    email: 'nabila.islam@example.com',
    phone: '+1 (512) 555-0131',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    job: 'backend',
    status: 'PENDING',
    score: 64,
    appliedAt: '2025-11-25T10:14:00Z',
    updatedAt: '2025-11-25T10:14:00Z',
    headline: 'Backend engineer — Python & distributed systems',
    summary:
      'Backend engineer with five years building Python services and data pipelines. Enjoys making messy ingestion problems legible and reliable.',
    coverLetter:
      'I’m a backend engineer with a focus on Python services and data pipelines. I’ve built ingestion systems that tolerate messy inputs and enjoyed the debugging that comes with distributed systems. I’m looking for a team with real scale problems.',
    expectedSalary: 132000,
    availableFrom: '2026-02-09',
    work: [
      role(
        'Lumen Retail',
        'Backend Engineer',
        '2021-11-01',
        null,
        'Built supplier-ingestion pipelines and improved failure recovery for nightly data loads.',
        ['Python', 'PostgreSQL', 'Airflow'],
      ),
      role(
        'Fieldstone Studio',
        'Software Engineer',
        '2019-05-01',
        '2021-10-31',
        'Built internal APIs and data tooling for studio operations.',
        ['Python', 'FastAPI', 'PostgreSQL'],
      ),
    ],
    education: [
      education(
        'University of Texas at Austin',
        'B.Sc. Computer Science',
        'Computer Science',
        '2015-08-01',
        '2019-05-15',
      ),
    ],
    skills: [
      skill('Python', 'EXPERT', 5),
      skill('FastAPI', 'ADVANCED', 4),
      skill('PostgreSQL', 'ADVANCED', 4),
      skill('Airflow', 'INTERMEDIATE', 3),
      skill('Distributed systems', 'INTERMEDIATE', 3),
    ],
    links: {
      github: 'https://github.com/nabilaislam',
    },
  }),
]

/** Filter chips, in pipeline order. `ALL` is UI-only. */
export const STATUS_ORDER: ApplicationStatus[] = [
  'PENDING',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
]

/** The next forward step the employer can take from each status. */
export const NEXT_STATUS: Partial<
  Record<ApplicationStatus, { status: ApplicationStatus; label: string }>
> = {
  PENDING: { status: 'REVIEWING', label: 'Start review' },
  REVIEWING: { status: 'SHORTLISTED', label: 'Shortlist candidate' },
  SHORTLISTED: { status: 'INTERVIEW_SCHEDULED', label: 'Move to interview' },
  INTERVIEW_SCHEDULED: { status: 'HIRED', label: 'Mark as hired' },
}

const REJECTABLE: ApplicationStatus[] = [
  'PENDING',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
]

export function canReject(status: ApplicationStatus) {
  return REJECTABLE.includes(status)
}

const shortDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const longDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const dateTime = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const salary = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function parseDate(value: string) {
  return new Date(`${value}T00:00:00Z`)
}

export function fullName(candidate: CandidateSummary) {
  return `${candidate.firstName} ${candidate.lastName}`
}

export function initials(candidate: CandidateSummary) {
  return `${candidate.firstName.charAt(0)}${candidate.lastName.charAt(0)}`.toUpperCase()
}

export function candidateLocation(application: EmployerApplication) {
  const { city, state, country } = application.resume.personalInfo.presentAddress
  return [city, state, country].filter(Boolean).join(', ')
}

export function formatShortDate(value: string) {
  return shortDate.format(new Date(value))
}

export function formatDate(value: string) {
  return longDate.format(parseDate(value))
}

export function formatDateTime(value: string) {
  return dateTime.format(new Date(value))
}

export function formatMonthYear(value: string) {
  return monthYear.format(parseDate(value))
}

export function formatWorkRange(work: ResumeWorkExperience) {
  const start = formatMonthYear(work.startDate)
  const end = work.isCurrentJob ? 'Present' : work.endDate ? formatMonthYear(work.endDate) : 'Present'
  return `${start} — ${end}`
}

export function formatEducationRange(education: ResumeEducation) {
  const start = formatMonthYear(education.startDate)
  const end = education.isCurrentlyStudying ? 'Present' : formatMonthYear(education.endDate)
  return `${start} — ${end}`
}

export function formatWorkLocation(work: ResumeWorkExperience) {
  return [work.city, work.state, work.country].filter(Boolean).join(', ')
}

export function formatSalary(value: number) {
  return salary.format(value)
}
