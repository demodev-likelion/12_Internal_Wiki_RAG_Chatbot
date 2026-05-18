# 12_Internal_Wiki_RAG_Chatbot

Claude Code 강의 Chapter 12 결과물입니다. Supabase에 저장한 사내 문서를 Gemini Embedding으로 임베딩하고, pgvector로 검색해 근거 기반 답변을 제공하는 RAG 챗봇 웹앱입니다.

## 프로젝트 개요

- 목적: 사내 문서를 자연어로 검색하고 출처 기반 답변을 제공하는 위키/챗봇 서비스 구현
- 학습 포인트: 문서 CRUD, 청크 분할, 임베딩 생성, 벡터 검색, RAG 프롬프트, 스트리밍 답변, 출처 표시, Vercel 배포
- 데모: https://demodev-likelion-rag.vercel.app
- 원본 레포: https://github.com/swan-crypto/wiki

## 주요 기능

- 문서 목록/상세 조회
- 문서 작성, 수정, 삭제
- 문서 본문 청크 분할
- Gemini Embedding 생성
- Supabase pgvector 기반 유사도 검색
- 검색된 문서 청크를 근거로 한 AI 챗봇 답변
- 플로팅 챗 UI와 채팅 세션 관리
- 등록 문서에 없는 질문에 대한 안전한 안내 응답

## 기술 스택

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- pgvector
- Gemini API
- React Markdown

## 환경 변수

```bash
NEXT_PUBLIC_SUPABASE_URL=Supabase_프로젝트_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=Supabase_Publishable_Key
GEMINI_API_KEY=Gemini_API_키
```

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 열어 확인합니다.

## 주요 명령어

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## 테스트 문서 시드

```bash
npx tsx scripts/seed-test-doc.ts
```

## 강의 활용 포인트

이 프로젝트는 문서 기반 챗봇의 핵심 흐름인 저장, 임베딩, 검색, 답변 생성을 한 프로젝트 안에서 확인할 수 있는 Chapter 12 최종 참고 결과물입니다.
