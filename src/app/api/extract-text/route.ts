import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

const TEXT_MIME_TYPES = ['text/plain', 'text/markdown', 'text/x-markdown']
const MAX_SIZE_BYTES = 18 * 1024 * 1024

export async function POST(request: Request) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return Response.json({ error: '파일이 없습니다.' }, { status: 400 })
  }

  if (file.size > MAX_SIZE_BYTES) {
    return Response.json({ error: '파일 크기는 18MB 이하여야 합니다.' }, { status: 400 })
  }

  const mimeType = file.type || 'application/octet-stream'

  // .txt / .md 는 클라이언트 쪽에서도 읽을 수 있지만 서버에서 처리
  if (TEXT_MIME_TYPES.includes(mimeType) || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
    const text = await file.text()
    return Response.json({ text })
  }

  // PDF / 이미지 → Gemini로 추출
  const arrayBuffer = await file.arrayBuffer()
  const base64 = Buffer.from(arrayBuffer).toString('base64')

  const result = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { mimeType, data: base64 } },
        { text: '이 파일의 텍스트 내용을 그대로 추출해주세요. 추가 설명 없이 본문 텍스트만 반환하세요.' },
      ],
    }],
  })

  const text = result.text ?? ''
  return Response.json({ text })
}
