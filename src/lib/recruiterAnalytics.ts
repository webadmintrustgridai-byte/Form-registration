import { RecruiterCandidateRecord } from '@/types/application'

export interface CandidateScoreBreakdown {
  overall: number
  academic: number
  skills: number
  projects: number
  experience: number
  leadership: number
  hackathons: number
}

export const CANDIDATE_SCORE_WEIGHTS = {
  academic: 0.4,
  skills: 0.2,
  projects: 0.2,
  experience: 0.1,
  leadership: 0.05,
  hackathons: 0.05,
}

const clampScore = (value: number) => Math.max(0, Math.min(100, value))
const roundScore = (value: number) => Math.round(clampScore(value))

export function scoreCandidate(candidate: RecruiterCandidateRecord): CandidateScoreBreakdown {
  const academicInputs = [
    Number(candidate.cgpa) * 10,
    Number(candidate.tenthPercentage),
    Number(candidate.twelfthPercentage),
    (Number(candidate.mpeCutOff) / 200) * 100,
  ].filter(Number.isFinite)
  const academic =
    academicInputs.length > 0
      ? academicInputs.reduce((total, score) => total + clampScore(score), 0) /
        academicInputs.length
      : 0
  const skills = clampScore((candidate.allSkills.length / 10) * 100)
  const projectCount = candidate.projectsCount || candidate.projects.length
  const projects = clampScore((projectCount / 3) * 100)
  const experienceCount =
    candidate.internships.length + candidate.workExperiences.length
  const experience = clampScore((experienceCount / 2) * 100)
  const leadership = candidate.hasLeadership ? 100 : 0
  const hackathons = candidate.hasHackathon ? 100 : 0

  return {
    overall: roundScore(
      academic * CANDIDATE_SCORE_WEIGHTS.academic +
        skills * CANDIDATE_SCORE_WEIGHTS.skills +
        projects * CANDIDATE_SCORE_WEIGHTS.projects +
        experience * CANDIDATE_SCORE_WEIGHTS.experience +
        leadership * CANDIDATE_SCORE_WEIGHTS.leadership +
        hackathons * CANDIDATE_SCORE_WEIGHTS.hackathons
    ),
    academic: roundScore(academic),
    skills: roundScore(skills),
    projects: roundScore(projects),
    experience: roundScore(experience),
    leadership: roundScore(leadership),
    hackathons: roundScore(hackathons),
  }
}

export function meetsShortlistCriteria(candidate: RecruiterCandidateRecord): boolean {
  const score = scoreCandidate(candidate)
  return (
    candidate.cgpa > 8 &&
    candidate.tenthPercentage > 80 &&
    candidate.twelfthPercentage > 80 &&
    candidate.mpeCutOff > 150 &&
    candidate.projectsCount >= 2 &&
    score.skills > 70
  )
}
