export interface Resource {
  name: string;
  url: string;
  description: string;
}

export interface RoadmapStep {
  step: string;
  description: string;
  resources: Resource[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
}

export interface Answer {
  question: string;
  answer: string;
}

export interface QuizResult {
  suggestedRole: string;
  roadmap: RoadmapStep[];
  projectIdeas: string[];
}

export interface ReadinessAnalysis {
  readinessScore: number;
  strengths: string[];
  weaknesses: string[];
  improvementRoadmap: RoadmapStep[];
}

export interface VoiceAnswer {
  question: string;
  audioBlob: Blob;
}

// New types for Industry Insights Pathway
export interface IndustryTrend {
  title: string;
  summary: string;
}

export interface ResearchSummary {
  title: string;
  summary: string;
}

export interface CareerForecast {
  role: string;
  outlook: string;
  reasoning: string;
}

export interface IndustryInsightsResult {
  trends: IndustryTrend[];
  researchSummaries: ResearchSummary[];
  careerForecast: CareerForecast[];
}

export interface GroundingSource {
    uri: string;
    title: string;
}
