import { GoogleGenAI, Type } from "@google/genai";
import { Bird } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const birdSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    name: { type: Type.STRING },
    scientificName: { type: Type.STRING },
    description: { type: Type.STRING },
    funFact: { type: Type.STRING },
    diet: { type: Type.STRING },
    habitat: { type: Type.STRING },
    conservationStatus: { type: Type.STRING },
    breedingHabits: { type: Type.STRING },
    imageDescription: { type: Type.STRING },
    totalDistanceKm: { type: Type.NUMBER },
    avgDailyDistanceKm: { type: Type.NUMBER },
    color: { type: Type.STRING },
    path: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          lat: { type: Type.NUMBER },
          lng: { type: Type.NUMBER },
        },
        required: ["lat", "lng"],
      },
    },
    pointsOfInterest: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          lat: { type: Type.NUMBER },
          lng: { type: Type.NUMBER },
          label: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['breeding', 'wintering', 'stopover'] }
        },
        required: ["lat", "lng", "label", "type"]
      }
    },
    environmentalFactors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          lat: { type: Type.NUMBER },
          lng: { type: Type.NUMBER },
          label: { type: Type.STRING },
          description: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['weather', 'food', 'geography'] }
        },
        required: ["lat", "lng", "label", "description", "type"]
      }
    },
    timeline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          month: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          effort: { type: Type.STRING, enum: ['High', 'Moderate', 'Low', 'Stationary'] }
        },
        required: ["month", "title", "description", "effort"]
      }
    }
  },
  required: [
    "id", "name", "scientificName", "description", "path", "color", 
    "funFact", "totalDistanceKm", "avgDailyDistanceKm", "pointsOfInterest", "environmentalFactors", "timeline",
    "diet", "habitat", "conservationStatus", "breedingHabits", "imageDescription"
  ],
};

const SYSTEM_INSTRUCTION = `
  You are an expert ornithologist and cartographer. 
  Your goal is to provide accurate, approximate 3D flight path coordinates for famous migratory birds.
  You must also identify key geographical locations (breeding/wintering grounds), environmental factors (winds, food sources), and a chronological timeline of their migration cycle.
  Focus on generating smooth paths that span continents where applicable.
  Ensure coordinates are sequential to form a continuous line.
`;

export const fetchMigratoryBirds = async (): Promise<Bird[]> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return [];
  }

  const prompt = `
    Generate a list of 8 diverse and famous migratory birds (e.g., Arctic Tern, Bar-tailed Godwit, Barn Swallow, Osprey, White Stork, Ruby-throated Hummingbird).
    
    For each bird, provide:
    1. Name and Scientific Name.
    2. A brief, engaging description (max 30 words).
    3. A fun fact about their migration.
    4. Approximate total round-trip distance in KM.
    5. Approximate average daily flight distance in KM during active migration ('avgDailyDistanceKm').
    6. A HEX color code unique to this bird (bright, visible colors).
    7. A 'path' array containing EXACTLY 30 coordinate points (latitude, longitude) tracing their annual migration route.
    8. 'pointsOfInterest': 3 key locations (Breeding Ground, Wintering Ground, Major Stopover).
    9. 'environmentalFactors': 3 specific factors along the route (e.g., "Trade Winds" (weather), "Rich Fishing Grounds" (food), "Himalayan Crossing" (geography)).
    10. 'timeline': 4-5 sequential events representing the migration cycle. Include 'month', 'title', 'description', and 'effort' (High, Moderate, Low, or Stationary).
    11. Encyclopedia details: 'diet' (short summary), 'habitat' (key environments), 'conservationStatus' (e.g., "Least Concern", "Vulnerable", "Endangered"), and 'breedingHabits' (short summary).
    12. 'imageDescription': A highly detailed, photorealistic visual description of the bird suitable for an image generator.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: birdSchema,
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text) as Bird[];
    return data.map((b, i) => ({ ...b, id: b.id || `bird-${i}-${Math.random().toString(36).substr(2, 9)}` }));

  } catch (error) {
    console.error("Failed to fetch bird data", error);
    return [];
  }
};

export const searchBirdByName = async (query: string): Promise<Bird | null> => {
  if (!apiKey || !query) return null;

  const prompt = `
    Generate detailed data for the specific migratory bird: "${query}".
    If "${query}" is not a known bird or not migratory, select the closest matching famous migratory bird.
    
    Provide all the same fields as the bulk request:
    Name, Scientific Name, Description, Fun Fact, Distance, Path (30 coords), POIs, Environmental Factors, Timeline, Encyclopedia details, and Image Description.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: birdSchema,
      },
    });

    const text = response.text;
    if (!text) return null;
    
    const bird = JSON.parse(text) as Bird;
    return { ...bird, id: `bird-search-${Math.random().toString(36).substr(2, 9)}` };

  } catch (error) {
    console.error("Failed to search bird", error);
    return null;
  }
};
