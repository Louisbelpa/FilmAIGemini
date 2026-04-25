import { GoogleGenAI, Type } from "@google/genai";
import { GameMode, MovieQuestion } from "../types.ts";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `Tu es un maître du quiz cinématographique expert. 
Ta mission est de générer des questions de quiz stimulantes et amusantes sur des films célèbres.
Tu dois répondre strictement en JSON.`;

export async function generateMovieQuestion(mode: GameMode): Promise<MovieQuestion> {
  let prompt = "";
  
  switch (mode) {
    case GameMode.SYNOPSIS:
      prompt = "Génère un synopsis mystérieux pour un film célèbre sans nommer le titre, les personnages principaux ou l'acteur. Le synopsis doit être intrigant.";
      break;
    case GameMode.EMOJI:
      prompt = "Représente un film célèbre uniquement avec une suite de 3 à 5 emojis. Ne donne aucun texte dans l'indice.";
      break;
    case GameMode.CAST:
      prompt = "Donne une liste de 3 acteurs secondaires ou rôles iconiques (sans donner le nom des personnages s'ils sont dans le titre) pour faire deviner un film.";
      break;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `${prompt}\nFournis également 3 mauvaises réponses (crédibles) et la bonne réponse.`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING, description: "Le titre exact du film." },
          clue: { type: Type.STRING, description: "L'indice (synopsis, emojis ou cast)." },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Liste de 4 options incluant la bonne réponse, mélangées." 
          },
          explanation: { type: Type.STRING, description: "Une courte anecdote sur le film." },
          hint: { type: Type.STRING, description: "Un indice supplémentaire (ex: année de sortie ou réalisateur)." }
        },
        required: ["answer", "clue", "options", "explanation", "hint"]
      }
    }
  });

  const data = JSON.parse(response.text);
  
  return {
    id: Math.random().toString(36).substring(7),
    ...data
  };
}
