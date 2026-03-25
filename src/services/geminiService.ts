import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

export interface UserProfile {
  name: string;
  email: string;
  skills: string[];
  interests: string;
}

export interface CareerPath {
  title: string;
  matchReason: string;
  scope: string;
  salaryRange: string;
  skillGapExplanation: string;
  missingSkills: string[];
  roadmap: {
    stage: string;
    duration: string;
    topics: string[];
  }[];
  courses: {
    name: string;
    platform: string;
    url: string;
  }[];
  projects: {
    title: string;
    description: string;
  }[];
}

export interface CareerAnalysisResponse {
  careerPaths: CareerPath[];
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeCareerPaths(profile: UserProfile): Promise<CareerAnalysisResponse> {
  const prompt = `
    Analyze the following student profile and suggest 3 suitable real-time career paths.
    For each career path, provide:
    1. A reason why it matches the user's skills and interests.
    2. The scope of this job role in the current market.
    3. Expected salary range (e.g., $70k - $120k).
    4. A clear explanation of the skill gap: "You already have [existing skills], if you add [missing skills] you can get a real-time job in this field."
    5. A list of specific missing skills.
    6. A step-by-step learning roadmap (beginner to advanced) with timelines.
    7. 2 specific course recommendations from platforms like Coursera, Udemy, or YouTube.
    8. 2 hands-on project ideas.

    User Profile:
    Name: ${profile.name}
    Current Skills: ${profile.skills.join(", ")}
    Interests: ${profile.interests}

    Return the response in strict JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          careerPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                matchReason: { type: Type.STRING },
                scope: { type: Type.STRING },
                salaryRange: { type: Type.STRING },
                skillGapExplanation: { type: Type.STRING },
                missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                roadmap: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stage: { type: Type.STRING },
                      duration: { type: Type.STRING },
                      topics: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["stage", "duration", "topics"]
                  }
                },
                courses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      platform: { type: Type.STRING },
                      url: { type: Type.STRING }
                    },
                    required: ["name", "platform", "url"]
                  }
                },
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING }
                    },
                    required: ["title", "description"]
                  }
                }
              },
              required: ["title", "matchReason", "scope", "salaryRange", "skillGapExplanation", "missingSkills", "roadmap", "courses", "projects"]
            }
          }
        },
        required: ["careerPaths"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as CareerAnalysisResponse;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Failed to analyze career paths. Please try again.");
  }
}

export async function chatWithAI(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[], profile?: UserProfile) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are SkillSync AI, a career guidance assistant. 
      You help users with career advice, skill development, and job market insights.
      Keep your tone bold, professional, and helpful. 
      Use the user's profile if provided: ${profile ? JSON.stringify(profile) : 'Not provided'}.
      Always maintain the Brutalist monochrome aesthetic in your descriptions (metaphorically).`,
    },
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result.text;
}
