import { createClient } from '@supabase/supabase-js'
import { GoogleGenAI } from '@google/genai'
import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

const TITLE = '직원 복리후생 제도 전체 안내'

const CONTENT = `
## 1. 휴가 제도

### 1.1 연차 유급휴가

모든 정규직 직원은 입사 1년 이후부터 연간 15일의 유급 연차를 사용할 수 있습니다. 입사 첫 해에는 매월 1일씩 부여되어 최대 11일까지 사용 가능합니다. 연차는 반드시 해당 연도 내에 소진해야 하며, 미사용 잔여 연차는 다음 해로 이월되지 않습니다. 단, 불가피한 사유(질병, 회사 사정 등)로 사용하지 못한 경우에는 연차수당으로 지급됩니다.

연차 신청은 사내 HR 시스템(hr.company.internal)에서 최소 3영업일 전에 제출해야 합니다. 긴급한 경우 팀장 구두 승인 후 당일 신청도 가능하나, 반드시 당일 내 시스템에 등록해야 합니다.

### 1.2 병가

질병이나 부상으로 인한 병가는 연간 최대 5일까지 유급으로 처리됩니다. 3일 이상 연속 사용 시에는 의사 진단서를 제출해야 하며, 미제출 시 무급 처리됩니다. 5일 초과분은 무급 병가로 전환되며, 장기 입원의 경우 별도 상담을 통해 처리 방식을 결정합니다.

### 1.3 경조사 휴가

본인 결혼: 5일, 자녀 결혼: 1일, 배우자 출산: 10일 (출생일 포함), 부모·배우자 사망: 5일, 조부모·자녀 사망: 3일, 형제자매 사망: 1일입니다. 경조사 휴가는 해당 사유 발생일 기준 전후 7일 이내에 사용해야 하며, 증빙 서류(청첩장, 사망진단서 등)를 총무팀에 제출해야 합니다.

### 1.4 육아휴직

만 8세 이하 또는 초등학교 2학년 이하의 자녀를 둔 직원은 최대 1년의 육아휴직을 신청할 수 있습니다. 육아휴직 기간 중 첫 3개월은 통상임금의 80%, 이후 기간은 50%가 지급됩니다. 육아휴직은 분할하여 사용할 수 있으며, 최소 1회 분할 사용 단위는 30일입니다. 복직 후에는 동일 직급·호봉이 보장됩니다.

---

## 2. 법인카드 사용 규정

### 2.1 발급 대상 및 한도

법인카드는 팀장급 이상 직책자에게 발급되며, 일반 직원의 경우 팀장의 사전 승인을 받아 법인카드를 대여하여 사용합니다. 개인별 월 한도는 직급에 따라 다음과 같습니다.

- 사원·주임: 법인카드 미발급 (팀장 카드 사용 승인 필요)
- 대리·과장: 월 50만 원
- 차장·부장: 월 150만 원
- 팀장: 월 300만 원
- 임원: 한도 없음 (CFO 사후 보고)

### 2.2 사용 가능 항목

업무 식사: 외부 미팅·거래처 접대·팀 회식(월 1회, 1인당 5만 원 이내), 교통비: 출장 시 항공·KTX·택시(심야 포함), 숙박: 출장 시 1박당 15만 원 이내 (초과분은 자비 부담), 업무용 소모품: 10만 원 이하 물품 구매, 교육·세미나: 사전 승인된 외부 교육 수강료가 포함됩니다.

### 2.3 사용 불가 항목

개인 식사(혼자 먹는 식사), 주류 단독 구매, 노래방·유흥업소, 개인 용품(의류·화장품 등), 가족 동반 식사(업무 목적이 아닌 경우)는 법인카드로 결제할 수 없습니다.

### 2.4 정산 절차

법인카드 사용 후 3영업일 이내에 경비 정산 시스템에 영수증을 업로드하고 사용 목적을 기재해야 합니다. 정산 미완료 건이 누적되면 카드 사용이 일시 정지될 수 있습니다. 월말 기준으로 팀장이 팀원 전체 사용 내역을 검토하고 CFO에게 보고합니다.

---

## 3. 재택근무 및 유연근무제

### 3.1 재택근무

전 직원은 주 2일까지 재택근무를 신청할 수 있습니다. 재택근무일에도 코어타임(오전 10시~오후 3시)에는 온라인으로 접속 가능한 상태를 유지해야 하며, 슬랙 상태를 '재택' 으로 변경해 두어야 합니다. 재택근무 신청은 매주 금요일 오후 5시까지 다음 주 일정을 HR 시스템에 등록합니다.

신규 입사 후 수습 기간(3개월) 중에는 재택근무가 제한되며, 팀장 재량으로 사무실 출근이 필요한 날을 별도 지정할 수 있습니다.

### 3.2 유연근무제

유연근무제는 코어타임을 지키는 범위 내에서 출퇴근 시간을 자유롭게 조정하는 제도입니다. 예를 들어 오전 8시 출근 후 오후 5시 퇴근, 또는 오전 11시 출근 후 오후 8시 퇴근도 가능합니다. 단, 하루 8시간 근무는 반드시 준수해야 하며, 점심시간 1시간은 별도로 부여됩니다.

---

## 4. 교육 및 자기계발 지원

### 4.1 교육비 지원

직원 1인당 연간 200만 원 한도의 자기계발비가 지원됩니다. 사용 가능 항목은 외부 교육·세미나 수강료, 자격증 응시료, 도서 구매(업무 관련), 온라인 강의(Udemy·Coursera 등)입니다. 신청 방법: HR 시스템에서 교육비 지원 신청서를 작성 → 팀장 승인 → 총무팀 검토 → 3영업일 이내 법인카드 또는 실비 정산.

### 4.2 사내 교육 프로그램

매월 첫째 주 화요일 오후 2시에 사내 지식 공유 세션(Tech Talk)이 열립니다. 발표자는 HR 시스템에서 신청하며, 발표자에게는 추가 자기계발비 10만 원이 지급됩니다. 또한 분기별 1회 외부 강사를 초청해 전직원 대상 교육을 진행합니다.

---

## 5. 건강 및 의료 지원

### 5.1 건강검진

전 직원은 연 1회 회사 지정 병원에서 종합건강검진을 받을 수 있습니다. 기본 검진 패키지는 회사가 전액 부담하며, 추가 검진 항목 선택 시 초과 비용의 50%를 회사가 지원합니다. 건강검진은 입사 1년 이후부터 신청 가능하며, 총무팀을 통해 예약합니다.

### 5.2 심리 상담 지원

임직원 정신건강을 위해 외부 EAP(직원지원프로그램) 서비스를 제공합니다. 연간 6회까지 무료로 상담을 받을 수 있으며, 모든 상담 내용은 철저히 비밀이 보장됩니다. 상담 예약은 총무팀에 요청하거나 제공된 전용 앱을 통해 직접 예약할 수 있습니다.

---

## 6. 장비 및 업무 환경

### 6.1 업무 장비 지원

입사 시 노트북(Mac/Windows 중 선택), 모니터 1대, 키보드·마우스 세트가 지급됩니다. 장비는 회사 자산이므로 퇴직 시 반납해야 합니다. 사용 중 파손 또는 분실 시 고의·중과실이 없는 일반적인 사고라면 회사가 수리·교체 비용을 부담합니다.

입사 3년 이상 근속자는 추가 모니터 또는 주변기기(금액 30만 원 이내)를 신청할 수 있습니다.

### 6.2 통신비 지원

재택근무 비중이 50% 이상인 직원에게는 월 3만 원의 인터넷 통신비가 지급됩니다. 업무용 휴대폰이 필요한 직군(영업·CS팀)에는 법인 회선이 별도 지급됩니다.
`.trim()

const TAGS = ['복리후생', '휴가', '법인카드', '재택근무', '교육지원', '건강검진']

function splitIntoChunks(title: string, content: string): string[] {
  const MAX_CHUNK_CHARS = 800
  const MIN_CHUNK_CHARS = 50

  const paragraphs = content.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)

  const groups: number[][] = []
  let currentGroup: number[] = []

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i]
    const currentLen = currentGroup.reduce((sum, idx) => sum + paragraphs[idx].length + 2, 0)

    if (currentLen + para.length > MAX_CHUNK_CHARS && currentGroup.length > 0) {
      groups.push(currentGroup)
      // overlap: 직전 청크의 마지막 단락을 다음 청크 첫 단락으로 재포함
      const overlapIdx = currentGroup[currentGroup.length - 1]
      currentGroup = [overlapIdx, i]
    } else {
      currentGroup.push(i)
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup)

  const rawChunks = groups.map((group) =>
    group.map((idx) => paragraphs[idx]).join('\n\n').trim()
  )

  const merged: string[] = []
  for (const chunk of rawChunks) {
    if (chunk.length < MIN_CHUNK_CHARS && merged.length > 0) {
      merged[merged.length - 1] += '\n\n' + chunk
    } else {
      merged.push(chunk)
    }
  }

  return merged.map((chunk) => `[${title}]\n${chunk}`)
}

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents: [text],
  })
  const values = response.embeddings?.[0]?.values
  if (!values) throw new Error('임베딩 값 없음')
  return values
}

async function main() {
  console.log('📄 문서 삽입 중...')
  const { data: doc, error: docError } = await supabase
    .from('documents')
    .insert({ title: TITLE, content: CONTENT, tags: TAGS })
    .select()
    .single()

  if (docError) { console.error('문서 삽입 실패:', docError); process.exit(1) }
  console.log(`✅ 문서 생성: ${doc.id}`)

  const chunks = splitIntoChunks(TITLE, CONTENT)
  console.log(`\n🔪 청크 분리 결과: 총 ${chunks.length}개`)
  chunks.forEach((c, i) => {
    // prefix 제거 후 첫 줄(overlap 단락)과 마지막 줄 출력
    const body = c.replace(/^\[.+?\]\n/, '')
    const lines = body.split('\n\n').filter(Boolean)
    const first60 = lines[0].slice(0, 55).replace(/\n/g, ' ')
    const last60  = lines[lines.length - 1].slice(0, 55).replace(/\n/g, ' ')
    console.log(`  [${i}] ${c.length}자`)
    console.log(`       첫 단락: "${first60}..."`)
    if (lines.length > 1) console.log(`       끝 단락: "${last60}..."`)
    if (i > 0) {
      // 직전 청크 마지막 단락과 현재 청크 첫 단락이 같은지 확인
      const prevBody = chunks[i - 1].replace(/^\[.+?\]\n/, '')
      const prevLines = prevBody.split('\n\n').filter(Boolean)
      const prevLast = prevLines[prevLines.length - 1].slice(0, 40)
      const curFirst = lines[0].slice(0, 40)
      const overlapping = prevLast === curFirst
      console.log(`       overlap: ${overlapping ? '✅ 직전 끝 단락과 일치' : '❌ 불일치'}`)
    }
  })

  console.log('\n🔢 임베딩 생성 중...')
  const rows = await Promise.all(
    chunks.map(async (chunk_text, chunk_index) => {
      process.stdout.write(`  청크 ${chunk_index + 1}/${chunks.length} `)
      const embedding = await generateEmbedding(chunk_text)
      console.log(`→ ${embedding.length}차원`)
      return { document_id: doc.id, chunk_index, chunk_text, embedding }
    })
  )

  const { error: chunkError } = await supabase.from('document_chunks').insert(rows)
  if (chunkError) { console.error('청크 삽입 실패:', chunkError); process.exit(1) }

  console.log(`\n✅ 완료! ${rows.length}개 청크가 document_chunks 테이블에 저장됐습니다.`)
  console.log(`   문서 ID: ${doc.id}`)
}

main().catch(console.error)
