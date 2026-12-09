import { DEMO_NOW } from '../jobs/data'

export { DEMO_NOW }

/**
 * Employer talent pool — seeded placeholder data.
 *
 * There is no employer candidate-directory endpoint yet. The screen composes
 * the shapes the services already expose:
 *   identity   → user-service `CandidateSummaryResponse` / `UserResponse`
 *   profile    → resume-service aggregates (summary, work, education, skills)
 *   shortlists → local, keyed by job-service job ids on the live roles
 *   outreach   → local, until a messaging / activity service exists
 *
 * Shortlist ids refer to the seeded ACTIVE roles in `features/employer/jobs`.
 * The page reads live roles from the shared jobs store, so a newly published
 * job becomes available for shortlisting without changing this file. Shortlist
 * toggles, notes, and outreach live in page state, so remounting the route
 * restores the seed set, like the other employer demo screens.
 */

export type CandidateAvailability = 'AVAILABLE_NOW' | 'OPEN_TO_OFFERS' | 'NOT_LOOKING'

export type CandidateSource = 'SOURCED' | 'REFERRAL' | 'TALENT_POOL' | 'PAST_APPLICANT'

export type CandidateWorkMode = 'ON_SITE' | 'HYBRID' | 'REMOTE'

export type SkillProficiency = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'

export type OutreachChannel = 'EMAIL' | 'CALL' | 'LINKEDIN' | 'MEETING'

export interface CandidateSkill {
  name: string
  proficiency: SkillProficiency
  years: number
}

export interface CandidateWork {
  title: string
  company: string
  location: string
  startDate: string
  endDate: string | null
  summary: string
  stack: string[]
}

export interface CandidateEducation {
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
}

export interface CandidateLinks {
  linkedin?: string
  github?: string
  portfolio?: string
}

export interface CandidateNote {
  id: number
  authorName: string
  content: string
  createdAt: string
}

export interface OutreachEntry {
  id: number
  channel: OutreachChannel
  summary: string
  authorName: string
  occurredAt: string
}

export interface TalentCandidate {
  id: number
  firstName: string
  middleName: string | null
  lastName: string
  email: string
  phoneNumber: string
  profilePictureUrl: string | null

  headline: string
  summary: string
  currentTitle: string
  currentCompany: string

  city: string
  state: string | null
  country: string
  workMode: CandidateWorkMode
  availability: CandidateAvailability
  availableFrom: string | null
  expectedSalary: number | null
  yearsExperience: number

  source: CandidateSource
  sourceDetail: string | null
  skills: CandidateSkill[]
  work: CandidateWork[]
  education: CandidateEducation[]
  links: CandidateLinks

  /** Live job-service ids this candidate has been set aside for. */
  shortlistedFor: number[]
  notes: CandidateNote[]
  outreach: OutreachEntry[]

  addedAt: string
  lastActiveAt: string
}

export const REVIEWER = {
  name: 'Farhan Kabir',
  initials: 'FK',
} as const

export const AVAILABILITY_LABEL: Record<CandidateAvailability, string> = {
  AVAILABLE_NOW: 'Available now',
  OPEN_TO_OFFERS: 'Open to offers',
  NOT_LOOKING: 'Not looking',
}

export const AVAILABILITY_TONE: Record<
  CandidateAvailability,
  'success' | 'primary' | 'soft'
> = {
  AVAILABLE_NOW: 'success',
  OPEN_TO_OFFERS: 'primary',
  NOT_LOOKING: 'soft',
}

export const SOURCE_LABEL: Record<CandidateSource, string> = {
  SOURCED: 'Sourced',
  REFERRAL: 'Referral',
  TALENT_POOL: 'Talent pool',
  PAST_APPLICANT: 'Past applicant',
}

export const WORK_MODE_LABEL: Record<CandidateWorkMode, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

export const PROFICIENCY_LABEL: Record<SkillProficiency, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  EXPERT: 'Expert',
}

export const OUTREACH_CHANNEL_LABEL: Record<OutreachChannel, string> = {
  EMAIL: 'Email',
  CALL: 'Call',
  LINKEDIN: 'LinkedIn',
  MEETING: 'Meeting',
}

function identity(
  id: number,
  firstName: string,
  middleName: string | null,
  lastName: string,
  email: string,
  phoneNumber: string,
) {
  return {
    id,
    firstName,
    middleName,
    lastName,
    email,
    phoneNumber,
    profilePictureUrl: null,
  }
}

function skill(name: string, proficiency: SkillProficiency, years: number): CandidateSkill {
  return { name, proficiency, years }
}

function role(
  title: string,
  company: string,
  location: string,
  startDate: string,
  endDate: string | null,
  summary: string,
  stack: string[],
): CandidateWork {
  return { title, company, location, startDate, endDate, summary, stack }
}

function education(
  institution: string,
  degree: string,
  field: string,
  startDate: string,
  endDate: string,
): CandidateEducation {
  return { institution, degree, field, startDate, endDate }
}

export const CANDIDATES: TalentCandidate[] = [
  {
    ...identity(
      301,
      'Amara',
      null,
      'Okafor',
      'amara.okafor@example.com',
      '+1 (512) 555-0142',
    ),
    headline: 'Backend engineer building calm, observable systems at scale.',
    summary:
      'I like services that are boring in the best way: clear contracts, honest metrics, and no surprises at 2 a.m. Most of my career has been in payments and marketplace infrastructure, where reliability is the product.',
    currentTitle: 'Staff Backend Engineer',
    currentCompany: 'Northwind Labs',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    workMode: 'HYBRID',
    availability: 'AVAILABLE_NOW',
    availableFrom: null,
    expectedSalary: 178000,
    yearsExperience: 8,
    source: 'SOURCED',
    sourceDetail: 'Found through a backend systems search.',
    skills: [
      skill('Java', 'EXPERT', 8),
      skill('PostgreSQL', 'ADVANCED', 7),
      skill('Kafka', 'ADVANCED', 5),
      skill('AWS', 'ADVANCED', 6),
      skill('Kubernetes', 'INTERMEDIATE', 4),
    ],
    work: [
      role(
        'Staff Backend Engineer',
        'Northwind Labs',
        'Austin, TX',
        '2021-03',
        null,
        'Led the ledger and reconciliation domain, cutting payment discrepancies by 38% while keeping p95 checkout latency under 180 ms.',
        ['Java', 'Kafka', 'PostgreSQL', 'AWS'],
      ),
      role(
        'Senior Backend Engineer',
        'Paystack',
        'Lagos, Nigeria · Remote',
        '2018-01',
        '2021-02',
        'Built payment rails and settlement jobs used across three markets; owned the on-call runbook and incident reviews.',
        ['Java', 'Redis', 'PostgreSQL'],
      ),
    ],
    education: [education('University of Lagos', 'BSc', 'Computer Science', '2013-09', '2017-06')],
    links: {
      linkedin: 'https://www.linkedin.com/in/amara-okafor',
      github: 'https://github.com/amaraokafor',
    },
    shortlistedFor: [11],
    notes: [
      {
        id: 9001,
        authorName: REVIEWER.name,
        content:
          'Strong systems depth. Ask about the Kafka migration and how the team handled replay safety.',
        createdAt: '2025-12-03T15:10:00Z',
      },
    ],
    outreach: [
      {
        id: 9101,
        channel: 'LINKEDIN',
        summary: 'Shared the Senior Backend Engineer brief; interested in the reliability scope.',
        authorName: REVIEWER.name,
        occurredAt: '2025-12-02T09:00:00Z',
      },
    ],
    addedAt: '2025-11-18T09:15:00Z',
    lastActiveAt: '2025-12-04T16:45:00Z',
  },
  {
    ...identity(
      302,
      'Rohan',
      null,
      'Mehta',
      'rohan.mehta@example.com',
      '+1 (416) 555-0198',
    ),
    headline: 'Frontend engineer who cares about the last 10% of the interaction.',
    summary:
      'I build product surfaces that feel quick and obvious, then spend the extra time on empty states, focus management, and the details people only notice when they are missing. Design systems are where I do my best work.',
    currentTitle: 'Senior Frontend Engineer',
    currentCompany: 'Lumen Health',
    city: 'Toronto',
    state: 'ON',
    country: 'Canada',
    workMode: 'REMOTE',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2026-01-05',
    expectedSalary: 142000,
    yearsExperience: 6,
    source: 'SOURCED',
    sourceDetail: 'Reached out after a design-systems conference talk.',
    skills: [
      skill('TypeScript', 'EXPERT', 6),
      skill('React', 'EXPERT', 6),
      skill('Next.js', 'ADVANCED', 4),
      skill('Accessibility', 'ADVANCED', 5),
      skill('Design systems', 'ADVANCED', 4),
    ],
    work: [
      role(
        'Senior Frontend Engineer',
        'Lumen Health',
        'Toronto, Canada · Remote',
        '2022-04',
        null,
        'Owned the patient scheduling surface and the shared component library; led the migration to React Server Components.',
        ['TypeScript', 'React', 'Next.js', 'Radix'],
      ),
      role(
        'Frontend Engineer',
        'Wattpad',
        'Toronto, Canada',
        '2019-05',
        '2022-03',
        'Shipped reader and creator tools used by millions of monthly visitors, with a focus on performance and accessibility.',
        ['React', 'TypeScript', 'GraphQL'],
      ),
    ],
    education: [
      education('University of Waterloo', 'BSc', 'Software Engineering', '2014-09', '2019-04'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/rohan-mehta',
      github: 'https://github.com/rohanmehta',
      portfolio: 'https://rohanmehta.dev',
    },
    shortlistedFor: [13],
    notes: [],
    outreach: [
      {
        id: 9102,
        channel: 'EMAIL',
        summary: 'Sent the Frontend Engineer role and design-system context; asked for availability.',
        authorName: REVIEWER.name,
        occurredAt: '2025-12-01T14:30:00Z',
      },
    ],
    addedAt: '2025-11-22T14:40:00Z',
    lastActiveAt: '2025-12-03T11:15:00Z',
  },
  {
    ...identity(
      303,
      'Sofia',
      null,
      'Alvarez',
      'sofia.alvarez@example.com',
      '+1 (512) 555-0176',
    ),
    headline: 'Product designer for complex workflows and quiet interfaces.',
    summary:
      'I design operational tools where the work is dense but the interface should not be. Most of my recent work has been in logistics and finance, pairing with engineers to turn messy internal processes into something people can learn in a day.',
    currentTitle: 'Staff Product Designer',
    currentCompany: 'Fieldnote',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    workMode: 'HYBRID',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2026-01-12',
    expectedSalary: 165000,
    yearsExperience: 9,
    source: 'REFERRAL',
    sourceDetail: 'Referred by Maya Chen in product.',
    skills: [
      skill('Product strategy', 'EXPERT', 9),
      skill('Interaction design', 'EXPERT', 9),
      skill('Figma', 'EXPERT', 8),
      skill('User research', 'ADVANCED', 7),
      skill('Design systems', 'ADVANCED', 5),
    ],
    work: [
      role(
        'Staff Product Designer',
        'Fieldnote',
        'Austin, TX',
        '2020-06',
        null,
        'Led design for the dispatch and field-ops platform; rebuilt the information architecture around the operator’s day.',
        ['Service design', 'Research', 'Design systems'],
      ),
      role(
        'Senior Product Designer',
        'IBM',
        'Austin, TX',
        '2016-08',
        '2020-05',
        'Designed data-heavy workflows for enterprise security teams and ran usability studies with analysts.',
        ['Interaction design', 'Prototyping', 'Research'],
      ),
    ],
    education: [
      education('Rhode Island School of Design', 'BFA', 'Communication Design', '2012-09', '2016-05'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/sofia-alvarez',
      portfolio: 'https://sofiaalvarez.design',
    },
    shortlistedFor: [12],
    notes: [
      {
        id: 9002,
        authorName: REVIEWER.name,
        content:
          'Portfolio shows strong operational design work. Ask her to walk through the dispatch flow and how she tested it.',
        createdAt: '2025-12-01T17:40:00Z',
      },
    ],
    outreach: [
      {
        id: 9103,
        channel: 'EMAIL',
        summary:
          'Sent the Product Designer role and team context; she is open to a conversation next week.',
        authorName: REVIEWER.name,
        occurredAt: '2025-11-29T16:15:00Z',
      },
      {
        id: 9104,
        channel: 'CALL',
        summary: 'Intro call booked for the product team. She asked about research ownership.',
        authorName: REVIEWER.name,
        occurredAt: '2025-12-03T11:00:00Z',
      },
    ],
    addedAt: '2025-11-12T11:20:00Z',
    lastActiveAt: '2025-12-02T18:20:00Z',
  },
  {
    ...identity(
      304,
      'Daniel',
      null,
      'Kim',
      'daniel.kim@example.com',
      '+1 (206) 555-0117',
    ),
    headline: 'Platform engineer who treats reliability as a design constraint.',
    summary:
      'I build the paved roads other engineers use: deploy pipelines, runtime platforms, and the observability that makes a production problem legible. I prefer small interfaces, clear ownership, and automation that is easy to debug.',
    currentTitle: 'Staff Platform Engineer',
    currentCompany: 'Meridian Cloud',
    city: 'Seattle',
    state: 'WA',
    country: 'USA',
    workMode: 'REMOTE',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2026-01-19',
    expectedSalary: 188000,
    yearsExperience: 10,
    source: 'TALENT_POOL',
    sourceDetail: 'Joined the talent pool in November.',
    skills: [
      skill('Kubernetes', 'EXPERT', 7),
      skill('Terraform', 'EXPERT', 6),
      skill('AWS', 'ADVANCED', 9),
      skill('Go', 'ADVANCED', 5),
      skill('Observability', 'ADVANCED', 6),
    ],
    work: [
      role(
        'Staff Platform Engineer',
        'Meridian Cloud',
        'Seattle, WA · Remote',
        '2019-08',
        null,
        'Owned the internal runtime platform and the deploy path for 60+ services; cut mean deploy time from 22 minutes to under 4.',
        ['Kubernetes', 'Go', 'Terraform', 'OpenTelemetry'],
      ),
      role(
        'Site Reliability Engineer',
        'Stripe',
        'Seattle, WA',
        '2015-03',
        '2019-07',
        'Ran availability for payments infrastructure and built the first error-budget review process for the team.',
        ['AWS', 'Python', 'Terraform'],
      ),
    ],
    education: [
      education('University of Washington', 'BS', 'Information Systems', '2011-09', '2015-06'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/daniel-kim-platform',
      github: 'https://github.com/danielkim',
    },
    shortlistedFor: [11],
    notes: [],
    outreach: [
      {
        id: 9105,
        channel: 'CALL',
        summary: 'Spoke at a platform meetup; followed up about the backend reliability scope.',
        authorName: REVIEWER.name,
        occurredAt: '2025-12-04T18:10:00Z',
      },
    ],
    addedAt: '2025-11-25T16:05:00Z',
    lastActiveAt: '2025-12-05T08:40:00Z',
  },
  {
    ...identity(
      305,
      'Priya',
      null,
      'Nair',
      'priya.nair@example.com',
      '+1 (917) 555-0163',
    ),
    headline: 'Data engineer turning messy event streams into trustworthy tables.',
    summary:
      'I work where analytics and infrastructure meet: event modeling, batch and streaming pipelines, and the quality checks that make a dashboard worth trusting. I like documenting the path a number takes from producer to report.',
    currentTitle: 'Senior Data Engineer',
    currentCompany: 'Delphine',
    city: 'Brooklyn',
    state: 'NY',
    country: 'USA',
    workMode: 'REMOTE',
    availability: 'AVAILABLE_NOW',
    availableFrom: null,
    expectedSalary: 152000,
    yearsExperience: 7,
    source: 'TALENT_POOL',
    sourceDetail: 'Joined the talent pool in November.',
    skills: [
      skill('Python', 'ADVANCED', 7),
      skill('SQL', 'EXPERT', 7),
      skill('Airflow', 'ADVANCED', 5),
      skill('dbt', 'ADVANCED', 4),
      skill('Snowflake', 'ADVANCED', 4),
    ],
    work: [
      role(
        'Senior Data Engineer',
        'Delphine',
        'Brooklyn, NY · Remote',
        '2021-02',
        null,
        'Built the customer-events pipeline and the data contracts behind it; reduced freshness incidents by half.',
        ['Python', 'Airflow', 'dbt', 'Snowflake'],
      ),
      role(
        'Data Engineer',
        'Etsy',
        'Brooklyn, NY',
        '2019-01',
        '2021-01',
        'Modeled marketplace analytics and maintained the experimentation dataset used by product teams.',
        ['SQL', 'Python', 'Airflow'],
      ),
    ],
    education: [
      education('New York University', 'MS', 'Data Science', '2017-09', '2019-05'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/priya-nair-data',
      github: 'https://github.com/priyanair',
    },
    shortlistedFor: [],
    notes: [],
    outreach: [],
    addedAt: '2025-11-28T10:10:00Z',
    lastActiveAt: '2025-12-01T09:30:00Z',
  },
  {
    ...identity(
      306,
      'Lucas',
      null,
      'Meyer',
      'lucas.meyer@example.com',
      '+49 30 5550 0184',
    ),
    headline: 'Engineering leader for teams that ship and sleep.',
    summary:
      'I lead small product teams with a bias toward clear boundaries, short feedback loops, and enough process to make the work predictable. I still read code, review designs, and take my turn in the on-call rotation.',
    currentTitle: 'Engineering Lead',
    currentCompany: 'Brightline',
    city: 'Berlin',
    state: null,
    country: 'Germany',
    workMode: 'HYBRID',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2026-02-01',
    expectedSalary: 198000,
    yearsExperience: 11,
    source: 'SOURCED',
    sourceDetail: 'Identified through a backend leadership search.',
    skills: [
      skill('Engineering leadership', 'EXPERT', 6),
      skill('Java', 'ADVANCED', 10),
      skill('Distributed systems', 'ADVANCED', 8),
      skill('Hiring', 'ADVANCED', 5),
      skill('Mentorship', 'EXPERT', 6),
    ],
    work: [
      role(
        'Engineering Lead',
        'Brightline',
        'Berlin, Germany',
        '2020-01',
        null,
        'Lead a team of eight across checkout and subscription services; introduced design reviews and a weekly reliability loop.',
        ['Java', 'Kotlin', 'Kafka', 'PostgreSQL'],
      ),
      role(
        'Senior Backend Engineer',
        'Zalando',
        'Berlin, Germany',
        '2015-04',
        '2019-12',
        'Built catalog and pricing services for a high-volume marketplace and mentored new engineers.',
        ['Java', 'PostgreSQL', 'AWS'],
      ),
    ],
    education: [
      education('Technische Universität Berlin', 'MSc', 'Computer Science', '2009-10', '2014-03'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/lucas-meyer-engineering',
    },
    shortlistedFor: [11],
    notes: [],
    outreach: [
      {
        id: 9106,
        channel: 'EMAIL',
        summary: 'Explored the backend role; wants scope over a small team and hands-on design work.',
        authorName: REVIEWER.name,
        occurredAt: '2025-11-27T08:30:00Z',
      },
    ],
    addedAt: '2025-11-21T08:50:00Z',
    lastActiveAt: '2025-12-04T10:05:00Z',
  },
  {
    ...identity(
      307,
      'Nia',
      null,
      'Thompson',
      'nia.thompson@example.com',
      '+1 (404) 555-0129',
    ),
    headline: 'Product-minded frontend engineer with a soft spot for empty states.',
    summary:
      'I enjoy the places where product decisions become interface decisions: empty states, permissions, search, and the tiny transitions that tell someone what just happened. I work closely with design and am comfortable owning a feature end to end.',
    currentTitle: 'Product Engineer',
    currentCompany: 'Cinder',
    city: 'Atlanta',
    state: 'GA',
    country: 'USA',
    workMode: 'HYBRID',
    availability: 'AVAILABLE_NOW',
    availableFrom: null,
    expectedSalary: 128000,
    yearsExperience: 4,
    source: 'PAST_APPLICANT',
    sourceDetail: 'Applied for the Frontend Engineer role in August 2025.',
    skills: [
      skill('React', 'ADVANCED', 4),
      skill('TypeScript', 'ADVANCED', 4),
      skill('CSS', 'ADVANCED', 4),
      skill('Testing', 'INTERMEDIATE', 3),
      skill('Product analytics', 'INTERMEDIATE', 2),
    ],
    work: [
      role(
        'Product Engineer',
        'Cinder',
        'Atlanta, GA',
        '2022-03',
        null,
        'Owned the activation and onboarding surfaces; rebuilt the invite flow and improved week-one retention by 11%.',
        ['React', 'TypeScript', 'CSS', 'Amplitude'],
      ),
      role(
        'Frontend Engineer',
        'Mailchimp',
        'Atlanta, GA',
        '2021-06',
        '2022-02',
        'Shipped campaign-building components and partnered with design on the first version of the shared UI kit.',
        ['React', 'JavaScript', 'Storybook'],
      ),
    ],
    education: [
      education('Spelman College', 'BA', 'Computer Science', '2017-08', '2021-05'),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/nia-thompson',
      github: 'https://github.com/niathompson',
      portfolio: 'https://niathompson.dev',
    },
    shortlistedFor: [13],
    notes: [
      {
        id: 9003,
        authorName: REVIEWER.name,
        content:
          'Previous interview feedback was strong on craft and collaboration. The timing was the only reason it did not move forward.',
        createdAt: '2025-11-29T14:20:00Z',
      },
    ],
    outreach: [
      {
        id: 9107,
        channel: 'EMAIL',
        summary:
          'Reconnected after the summer role closed; still interested in the frontend team and available now.',
        authorName: REVIEWER.name,
        occurredAt: '2025-11-30T15:45:00Z',
      },
    ],
    addedAt: '2025-11-26T13:30:00Z',
    lastActiveAt: '2025-12-05T12:10:00Z',
  },
  {
    ...identity(
      308,
      'Mateo',
      null,
      'Rossi',
      'mateo.rossi@example.com',
      '+39 02 5550 0172',
    ),
    headline: 'Service designer making complicated products legible.',
    summary:
      'I map the whole service before I touch a screen: the handoffs, the exceptions, and the places where people lose confidence. Then I prototype the smallest version that can answer the important question.',
    currentTitle: 'Senior Product Designer',
    currentCompany: 'Studio Forma',
    city: 'Milan',
    state: null,
    country: 'Italy',
    workMode: 'REMOTE',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2026-01-05',
    expectedSalary: 140000,
    yearsExperience: 7,
    source: 'TALENT_POOL',
    sourceDetail: 'Joined the talent pool in November.',
    skills: [
      skill('Service design', 'EXPERT', 7),
      skill('Prototyping', 'ADVANCED', 6),
      skill('User research', 'ADVANCED', 6),
      skill('Figma', 'ADVANCED', 5),
      skill('Facilitation', 'ADVANCED', 5),
    ],
    work: [
      role(
        'Senior Product Designer',
        'Studio Forma',
        'Milan, Italy · Remote',
        '2021-01',
        null,
        'Led service-design engagements for logistics and public-sector clients, from research through prototype handoff.',
        ['Service design', 'Research', 'Prototyping'],
      ),
      role(
        'Product Designer',
        'Bending Spoons',
        'Milan, Italy',
        '2018-09',
        '2020-12',
        'Designed mobile product flows across a portfolio of consumer apps and ran weekly usability sessions.',
        ['Figma', 'Prototyping', 'Mobile'],
      ),
    ],
    education: [
      education(
        'Politecnico di Milano',
        'BA',
        'Industrial Design',
        '2012-09',
        '2015-07',
      ),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/mateo-rossi-design',
      portfolio: 'https://mateorossi.studio',
    },
    shortlistedFor: [12],
    notes: [],
    outreach: [],
    addedAt: '2025-11-30T09:25:00Z',
    lastActiveAt: '2025-12-03T15:55:00Z',
  },
  {
    ...identity(
      309,
      'Hana',
      null,
      'Sato',
      'hana.sato@example.com',
      '+1 (604) 555-0105',
    ),
    headline: 'QA automation engineer who hunts the edge cases before customers do.',
    summary:
      'I build test suites that are fast enough to trust and specific enough to debug. I like working close to product and engineering so the first conversation about a defect happens before it reaches a customer.',
    currentTitle: 'QA Automation Engineer',
    currentCompany: 'Kite',
    city: 'Vancouver',
    state: 'BC',
    country: 'Canada',
    workMode: 'REMOTE',
    availability: 'NOT_LOOKING',
    availableFrom: null,
    expectedSalary: 118000,
    yearsExperience: 5,
    source: 'REFERRAL',
    sourceDetail: 'Referred by a former QA teammate.',
    skills: [
      skill('Playwright', 'ADVANCED', 4),
      skill('TypeScript', 'ADVANCED', 4),
      skill('API testing', 'ADVANCED', 5),
      skill('CI', 'INTERMEDIATE', 4),
      skill('Accessibility testing', 'INTERMEDIATE', 3),
    ],
    work: [
      role(
        'QA Automation Engineer',
        'Kite',
        'Vancouver, Canada · Remote',
        '2022-01',
        null,
        'Built the end-to-end test suite and release gate for the editor and publishing flows; reduced escaped defects by 27%.',
        ['Playwright', 'TypeScript', 'GitHub Actions'],
      ),
      role(
        'QA Engineer',
        'Hootsuite',
        'Vancouver, Canada',
        '2019-06',
        '2021-12',
        'Owned regression coverage for scheduling and analytics, and introduced accessibility checks into the release process.',
        ['Cypress', 'JavaScript', 'Accessibility'],
      ),
    ],
    education: [
      education(
        'Simon Fraser University',
        'BSc',
        'Computing Science',
        '2015-09',
        '2019-04',
      ),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/hana-sato-qa',
      github: 'https://github.com/hanasato',
    },
    shortlistedFor: [],
    notes: [],
    outreach: [],
    addedAt: '2025-11-10T12:00:00Z',
    lastActiveAt: '2025-11-24T11:35:00Z',
  },
  {
    ...identity(
      310,
      'Elias',
      null,
      'Haddad',
      'elias.haddad@example.com',
      '+44 20 7946 0188',
    ),
    headline: 'Full-stack engineer moving comfortably between APIs and interfaces.',
    summary:
      'I like product problems that cross the stack: a workflow that needs a new API, a UI state that exposes a gap in the data model, a performance issue that starts in a query. I optimize for small, legible changes and good handoffs.',
    currentTitle: 'Senior Software Engineer',
    currentCompany: 'Atlas Foundry',
    city: 'London',
    state: null,
    country: 'UK',
    workMode: 'REMOTE',
    availability: 'OPEN_TO_OFFERS',
    availableFrom: '2025-12-29',
    expectedSalary: 148000,
    yearsExperience: 6,
    source: 'TALENT_POOL',
    sourceDetail: 'Joined the talent pool in December.',
    skills: [
      skill('TypeScript', 'EXPERT', 6),
      skill('React', 'ADVANCED', 6),
      skill('Node.js', 'ADVANCED', 6),
      skill('PostgreSQL', 'ADVANCED', 5),
      skill('GraphQL', 'INTERMEDIATE', 4),
    ],
    work: [
      role(
        'Senior Software Engineer',
        'Atlas Foundry',
        'London, UK · Remote',
        '2022-02',
        null,
        'Built the workflow builder and its API, from schema design through the first customer rollout.',
        ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      ),
      role(
        'Full-stack Engineer',
        'Monzo',
        'London, UK',
        '2019-07',
        '2022-01',
        'Shipped internal operations tools for customer support and fraud review, with a focus on auditability.',
        ['TypeScript', 'React', 'GraphQL'],
      ),
    ],
    education: [
      education(
        'University of Manchester',
        'BEng',
        'Software Engineering',
        '2014-09',
        '2018-06',
      ),
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/elias-haddad',
      github: 'https://github.com/eliashaddad',
    },
    shortlistedFor: [11, 13],
    notes: [
      {
        id: 9004,
        authorName: REVIEWER.name,
        content:
          'Comfortable across both sides of the stack. Worth a conversation for the backend role first; frontend is the backup.',
        createdAt: '2025-12-02T09:05:00Z',
      },
      {
        id: 9005,
        authorName: REVIEWER.name,
        content: 'Portfolio includes a clear write-up of a workflow editor migration. Good signal.',
        createdAt: '2025-12-04T16:30:00Z',
      },
    ],
    outreach: [
      {
        id: 9108,
        channel: 'LINKEDIN',
        summary: 'Shared both live engineering roles; he is open to a backend-first conversation.',
        authorName: REVIEWER.name,
        occurredAt: '2025-12-04T12:20:00Z',
      },
    ],
    addedAt: '2025-12-01T15:30:00Z',
    lastActiveAt: '2025-12-05T14:20:00Z',
  },
]

function parseDate(value: string) {
  return new Date(value)
}

function parseMonth(value: string) {
  return new Date(`${value}-01T00:00:00Z`)
}

export function fullName(candidate: TalentCandidate) {
  return [candidate.firstName, candidate.middleName, candidate.lastName]
    .filter(Boolean)
    .join(' ')
}

export function initials(candidate: TalentCandidate) {
  const source = [candidate.firstName, candidate.lastName].filter(Boolean)
  return source.map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

export function candidateLocation(candidate: TalentCandidate) {
  return [candidate.city, candidate.state, candidate.country].filter(Boolean).join(', ')
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(parseDate(value))
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parseDate(value))
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parseDate(value))
}

export function formatMonthYear(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(parseMonth(value))
}

export function formatWorkRange(work: CandidateWork) {
  return `${formatMonthYear(work.startDate)} – ${
    work.endDate ? formatMonthYear(work.endDate) : 'Present'
  }`
}

export function formatEducationRange(entry: CandidateEducation) {
  return `${formatMonthYear(entry.startDate)} – ${formatMonthYear(entry.endDate)}`
}

export function formatSalary(value: number | null) {
  if (value === null) return 'Not shared'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function latestOutreach(candidate: TalentCandidate) {
  return candidate.outreach.reduce<OutreachEntry | null>((latest, entry) => {
    if (!latest) return entry
    return parseDate(entry.occurredAt).getTime() > parseDate(latest.occurredAt).getTime()
      ? entry
      : latest
  }, null)
}
