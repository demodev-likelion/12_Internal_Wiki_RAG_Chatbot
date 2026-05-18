import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents: [text],
  })
  const values = response.embeddings?.[0]?.values
  if (!values) throw new Error('Embedding 응답에 값이 없습니다')
  return values
}
