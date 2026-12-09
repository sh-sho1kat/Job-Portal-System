/**
 * Local taxonomy for the composer.
 *
 * `CreateJobRequest` carries numeric category, skill, and tag ids, so the form
 * needs a small lookup to render readable choices. These are demo ids only —
 * replace both lists with `GET /api/job-categories`, `GET /api/job-skills`,
 * and `GET /api/job-tags` when the job-service client lands.
 */

export interface JobCategoryOption {
  id: number
  name: string
}

export interface JobSkillOption {
  id: number
  name: string
  group: string
}

export interface JobTagOption {
  id: number
  name: string
}

export const JOB_CATEGORIES: JobCategoryOption[] = [
  { id: 1, name: 'Engineering' },
  { id: 2, name: 'Human Resources' },
  { id: 3, name: 'Finance' },
  { id: 4, name: 'Backend Development' },
  { id: 5, name: 'Frontend Development' },
  { id: 6, name: 'Data & AI' },
  { id: 7, name: 'DevOps & SRE' },
  { id: 8, name: 'Design' },
  { id: 9, name: 'Product Management' },
  { id: 10, name: 'Quality Assurance' },
  { id: 11, name: 'Marketing' },
  { id: 12, name: 'Sales' },
]

export const JOB_CATEGORY_LABEL: Record<number, string> = Object.fromEntries(
  JOB_CATEGORIES.map((category) => [category.id, category.name]),
)

export const JOB_SKILLS: JobSkillOption[] = [
  { id: 1, name: 'Java', group: 'Languages' },
  { id: 2, name: 'Python', group: 'Languages' },
  { id: 3, name: 'TypeScript', group: 'Languages' },
  { id: 4, name: 'JavaScript', group: 'Languages' },
  { id: 5, name: 'Go', group: 'Languages' },
  { id: 6, name: 'SQL', group: 'Languages' },
  { id: 7, name: 'Spring Boot', group: 'Frameworks' },
  { id: 8, name: 'React', group: 'Frameworks' },
  { id: 9, name: 'Node.js', group: 'Frameworks' },
  { id: 10, name: 'Next.js', group: 'Frameworks' },
  { id: 11, name: 'Laravel', group: 'Frameworks' },
  { id: 12, name: 'PostgreSQL', group: 'Data & infrastructure' },
  { id: 13, name: 'Redis', group: 'Data & infrastructure' },
  { id: 14, name: 'Kafka', group: 'Data & infrastructure' },
  { id: 15, name: 'Docker', group: 'Data & infrastructure' },
  { id: 16, name: 'Kubernetes', group: 'Data & infrastructure' },
  { id: 17, name: 'Terraform', group: 'Data & infrastructure' },
  { id: 18, name: 'AWS', group: 'Data & infrastructure' },
  { id: 19, name: 'CI/CD', group: 'Data & infrastructure' },
  { id: 20, name: 'Figma', group: 'Design & product' },
  { id: 21, name: 'User research', group: 'Design & product' },
  { id: 22, name: 'Design systems', group: 'Design & product' },
  { id: 23, name: 'Product strategy', group: 'Design & product' },
  { id: 24, name: 'Playwright', group: 'Quality & people' },
  { id: 25, name: 'Test automation', group: 'Quality & people' },
  { id: 26, name: 'Communication', group: 'Quality & people' },
  { id: 27, name: 'Mentoring', group: 'Quality & people' },
  { id: 28, name: 'Stakeholder management', group: 'Quality & people' },
]

export const JOB_SKILL_LABEL: Record<number, string> = Object.fromEntries(
  JOB_SKILLS.map((skill) => [skill.id, skill.name]),
)

export const JOB_SKILL_GROUPS = Array.from(
  JOB_SKILLS.reduce((groups, skill) => {
    const options = groups.get(skill.group) ?? []
    options.push(skill)
    groups.set(skill.group, options)
    return groups
  }, new Map<string, JobSkillOption[]>()),
  ([label, options]) => ({ label, options }),
)

export const JOB_TAGS: JobTagOption[] = [
  { id: 1, name: 'AI/ML' },
  { id: 2, name: 'Remote friendly' },
  { id: 3, name: 'Competitive programming' },
  { id: 4, name: 'High salary' },
  { id: 5, name: 'Growth stage' },
  { id: 6, name: 'Equity' },
  { id: 7, name: 'Health coverage' },
  { id: 8, name: 'Learning budget' },
  { id: 9, name: 'Flexible hours' },
  { id: 10, name: 'Visa support' },
  { id: 11, name: 'Parental leave' },
  { id: 12, name: 'Four-day week' },
]

export const JOB_TAG_LABEL: Record<number, string> = Object.fromEntries(
  JOB_TAGS.map((tag) => [tag.id, tag.name]),
)

export const SKILL_LIMIT = 20
export const TAG_LIMIT = 20

export function categoryName(categoryId: number | string | null | undefined) {
  if (categoryId === null || categoryId === undefined || categoryId === '') return null
  return JOB_CATEGORY_LABEL[Number(categoryId)] ?? null
}
