import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Answer, QuizResult, ReadinessAnalysis, IndustryInsightsResult, GroundingSource } from "../types";

function getGenAI() {
  // Fix: Per coding guidelines, the API key must be obtained from process.env.API_KEY. This resolves the TypeScript error with import.meta.env.
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set. Please ensure it is configured.");
  }
  return new GoogleGenAI({ apiKey });
}

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};


export async function getQuizQuestions(): Promise<QuizQuestion[]> {
  const ai = getGenAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate 10 multiple-choice questions for an engineering student to assess their personality, logical reasoning, and technical interests for career placement. Provide 4 options for each question.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["question", "options"],
          },
        },
      },
    });
    
    const questions = JSON.parse(response.text);
    return questions.slice(0, 10);

  } catch (error) {
    console.error("Error fetching quiz questions:", error);
    throw new Error("Failed to generate quiz questions. Please try again.");
  }
}

export async function evaluateQuizAnswers(answers: Answer[]): Promise<QuizResult> {
  const ai = getGenAI();
  const prompt = `
    An engineering student has answered a placement readiness quiz. Based on their answers, please evaluate their profile and generate a detailed, personalized career roadmap.

    Here are their answers:
    ${answers.map(a => `- Question: "${a.question}"\n  - Answer: "${a.answer}"`).join('\n')}

    Based on these answers, provide the following in JSON format:
    1.  A "suggestedRole": A suitable job role (e.g., "Software Developer", "Data Analyst", "DevOps Engineer").
    2.  A "roadmap": A 3-step beginner roadmap for the suggested role. Each step in the roadmap should be an object containing:
        - "step": A short title for the step (e.g., "Master the Fundamentals").
        - "description": A detailed, one-sentence explanation of what to do in this step.
        - "resources": An array of 2-3 specific, high-quality online resources (tutorials, courses, documentation) to help with this step. Each resource should be an object with:
            - "name": The name of the resource (e.g., "MDN Web Docs - JavaScript").
            - "url": The full URL to the resource.
            - "description": A brief, one-sentence summary of what the resource offers.
    3.  A "projectIdeas": Two simple project ideas suitable for a beginner in that role. Each idea should be a concise sentence.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedRole: { type: Type.STRING },
            roadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  description: { type: Type.STRING },
                  resources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        url: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ["name", "url", "description"],
                    },
                  },
                },
                required: ["step", "description", "resources"],
              },
            },
            projectIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["suggestedRole", "roadmap", "projectIdeas"],
        },
      },
    });
    
    return JSON.parse(response.text);

  } catch (error) {
    console.error("Error evaluating quiz answers:", error);
    throw new Error("Failed to evaluate your answers. Please try again.");
  }
}

export async function getTechnicalQuestions(role: string, domain: string, resumeFile: File): Promise<QuizQuestion[]> {
  const ai = getGenAI();
  const resumePart = await fileToGenerativePart(resumeFile);

  let roleAndDomainPrompt = "a technical role";
  if (role && domain) {
    roleAndDomainPrompt = `a "${role}" position in the "${domain}" domain`;
  } else if (role) {
    roleAndDomainPrompt = `a "${role}" position`;
  } else if (domain) {
    roleAndDomainPrompt = `a position in the "${domain}" domain`;
  }

  const prompt = `Based on the provided resume for a candidate interested in ${roleAndDomainPrompt}, generate 10 multiple-choice technical questions. The questions should be tailored to the skills, projects, and technologies mentioned in the resume to create a highly personalized assessment. Provide 4 plausible options for each question.`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [resumePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["question", "options"],
          },
        },
      },
    });
    return JSON.parse(response.text).slice(0, 10);
  } catch (error) {
    console.error("Error fetching technical questions:", error);
    throw new Error("Failed to generate technical questions.");
  }
}

export async function getHrQuestions(resumeFile: File): Promise<QuizQuestion[]> {
  const ai = getGenAI();
  const resumePart = await fileToGenerativePart(resumeFile);
  const prompt = `Based on the work experience and projects listed in this resume, generate 5 multiple-choice HR-style questions. These questions should be designed to allow the candidate to elaborate on their listed experiences (e.g., "Regarding your project X, what was the biggest challenge?"). Provide 4 plausible options for each question.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [resumePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["question", "options"],
          },
        },
      },
    });
    return JSON.parse(response.text).slice(0, 5);
  } catch (error) {
    console.error("Error fetching HR questions:", error);
    throw new Error("Failed to generate HR questions.");
  }
}

export async function getVoiceQuestions(resumeFile: File): Promise<{question: string}[]> {
    const ai = getGenAI();
    const resumePart = await fileToGenerativePart(resumeFile);
    const prompt = `Based on the attached resume, generate 2 open-ended interview questions for a voice response. One question should be a general "ice-breaker" (like "Tell me about yourself"), and the other should ask the candidate to elaborate on a specific project or skill mentioned in their resume.`;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [resumePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            question: { type: Type.STRING },
                        },
                        required: ["question"],
                    },
                },
            },
        });
        return JSON.parse(response.text).slice(0, 2);
    } catch (error) {
        console.error("Error fetching voice questions:", error);
        throw new Error("Failed to generate voice questions.");
    }
}

export async function getEssayPrompt(resumeFile: File): Promise<{prompt: string}> {
    const ai = getGenAI();
    const resumePart = await fileToGenerativePart(resumeFile);
    const prompt = `Generate a single, thought-provoking essay prompt for a student. The prompt should encourage them to connect their past experiences, as detailed in their attached resume, with their future career aspirations.`;
     try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [resumePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING },
                    },
                    required: ["prompt"],
                },
            },
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error fetching essay prompt:", error);
        throw new Error("Failed to generate essay prompt.");
    }
}


export async function analyzePlacementReadiness(
  resumeFile: File,
  role: string,
  domain: string,
  answers: Answer[],
  essayText: string,
): Promise<ReadinessAnalysis> {
  const ai = getGenAI();
  const resumePart = await fileToGenerativePart(resumeFile);
  
  let roleAndDomainText = "a technical position";
  if (role && domain) {
    roleAndDomainText = `a "${role}" position in the "${domain}" domain`;
  } else if (role) {
    roleAndDomainText = `a "${role}" position`;
  } else if (domain) {
    roleAndDomainText = `a position in the "${domain}" domain`;
  }

  const prompt = `
    As an expert career coach and technical recruiter, analyze the following student's profile for ${roleAndDomainText}.
    
    You are given their resume, their answers to a technical and HR assessment, and an essay on their career goals.
    
    Assessment Answers:
    ${answers.map(a => `- Question: "${a.question}"\n  - Answer: "${a.answer}"`).join('\n')}

    Essay Response:
    "${essayText}"

    Based on a thorough analysis of their resume, assessment answers, and essay, provide a detailed evaluation in the following JSON format:
    1.  "readinessScore": A score from 0 to 100 representing their overall placement readiness for this role.
    2.  "strengths": An array of 3-4 key strengths identified from their profile.
    3.  "weaknesses": An array of 3-4 key areas for improvement.
    4.  "improvementRoadmap": A detailed 3-step roadmap to address their weaknesses. Each step should be an object with:
        - "step": A short title for the step.
        - "description": A detailed explanation of what to do.
        - "resources": An array of 2 specific online resources (tutorials, courses) to help. Each resource should have:
            - "name": The name of the resource.
            - "url": The full URL.
            - "description": A brief summary.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: { parts: [resumePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            readinessScore: { type: Type.NUMBER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementRoadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  description: { type: Type.STRING },
                  resources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        url: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ["name", "url", "description"],
                    },
                  },
                },
                required: ["step", "description", "resources"],
              },
            },
          },
          required: ["readinessScore", "strengths", "weaknesses", "improvementRoadmap"],
        },
      },
    });

    return JSON.parse(response.text);

  } catch (error) {
    console.error("Error analyzing readiness:", error);
    throw new Error("Failed to analyze your readiness. Please try again.");
  }
}

export interface GetIndustryInsightsResponse {
  analysis: IndustryInsightsResult;
  sources: GroundingSource[];
}

export async function getIndustryInsights(domain: string): Promise<GetIndustryInsightsResponse> {
  const ai = getGenAI();
  const prompt = `
    Analyze the current state of the "${domain}" industry. Provide a detailed report based on the latest information from the web.

    Please structure your entire response as a single JSON object enclosed in a markdown code block (e.g., \`\`\`json\n{...}\n\`\`\`). Do not add any text or explanation outside of this code block.

    The JSON object must have the following structure:
    {
      "trends": [
        { "title": "A descriptive title for the trend", "summary": "A detailed 2-3 sentence summary of the trend." },
        { "title": "A second trend title", "summary": "A detailed 2-3 sentence summary." },
        { "title": "A third trend title", "summary": "A detailed 2-3 sentence summary." }
      ],
      "researchSummaries": [
        { "title": "Title of a recent research paper or finding", "summary": "A 2-3 sentence summary of the research." },
        { "title": "Title of a second research paper or finding", "summary": "A 2-3 sentence summary." }
      ],
      "careerForecast": [
        { "role": "An in-demand job role", "outlook": "e.g., High Growth, Stable Demand", "reasoning": "A brief explanation for why this role is in demand." },
        { "role": "Another in-demand job role", "outlook": "e.g., Strong Outlook", "reasoning": "A brief explanation." }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const text = response.text;
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (!jsonMatch || !jsonMatch[1]) {
      throw new Error("Invalid response format from AI. Could not find the expected JSON data block.");
    }
    const analysis: IndustryInsightsResult = JSON.parse(jsonMatch[1]);
    
    const rawSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: GroundingSource[] = rawSources
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title)
      .map((web: any) => ({ uri: web.uri, title: web.title }));
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return { analysis, sources: uniqueSources };

  } catch (error) {
    console.error("Error fetching industry insights:", error);
    if (error instanceof SyntaxError) {
        throw new Error("Failed to parse the insights from the AI. The response was not in the correct format.");
    }
    throw new Error(`Failed to generate insights for "${domain}". The model may not have found sufficient recent information, or an API error occurred.`);
  }
}
