import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface WordSyllable {
  text: string;
  phonetic: string;
}

export interface WordAnalysis {
  word: string;
  syllables: WordSyllable[];
  phonetic: string;
  meaning: string;
}

export async function analyzeWord(word: string): Promise<WordAnalysis> {
  if (!process.env.GEMINI_API_KEY) {
    // Fallback for demo if no key (though it should be injected)
    return {
      word,
      syllables: [{ text: word, phonetic: "" }],
      phonetic: "",
      meaning: "Please provide a GEMINI_API_KEY"
    };
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the English word "${word}". 
    Split it into syllables according to the 'one vowel one consonant' rule (一元一輔切): 
    Starting from the beginning of the word, every time you find a 'vowel + consonant' sequence, mark it as a syllable boundary if there's more of the word remaining.
    Example: 
    - eraser: e-ra-ser
    - important: im-por-tant
    - pencil: pen-cil
    Provide the phonetic symbols for each syllable and the whole word. 
    Also provide a short traditional Chinese meaning.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          syllables: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "The syllable text (e.g., 'e', 'ra', 'ser')" },
                phonetic: { type: Type.STRING, description: "The phonetic symbols for this syllable" }
              }
            }
          },
          phonetic: { type: Type.STRING, description: "Full phonetic symbols" },
          meaning: { type: Type.STRING, description: "Brief traditional Chinese meaning" }
        },
        required: ["word", "syllables", "phonetic", "meaning"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}') as WordAnalysis;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Failed to analyze word");
  }
}
