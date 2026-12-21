// 청첩장 편집 내용(content JSONB)의 단일 타입 소스.
// 모든 섹션 컴포넌트와 관리자 폼이 이 타입을 공유한다.

export interface Account {
  name: string
  bank: string
  number: string
}

export interface AccountGroup {
  label: string          // 예: '신랑측'
  accounts: Account[]
}

export interface InfoCard {
  title: string          // 예: '🌸 화동 소개'
  name: string           // 예: '김도윤'
  relation: string       // 예: '신부 친척 동생'
  message: string        // 줄바꿈(\n) 포함 가능
}

export interface TransitInfo {
  lines: string[]        // 버스 번호 줄 묶음
  note: string           // 예: '종합운동장앞 하차 · 도보 약 2분'
}

export interface InvitationContent {
  couple: {
    groomEn: string
    brideEn: string
    groomKo: string
    brideKo: string
  }
  date: {
    iso: string          // 'YYYY-MM-DD' — 달력/D-day 계산 기준
    display: string      // 예: '2027. 10. 23. SAT'
    time: string         // 예: '오후 12시'
  }
  greeting: {
    paragraphs: string[] // 일반 문단(각 문단 내 \n 줄바꿈 허용)
    emphasis: string     // 골드 강조 문단
    closing: string      // 마무리 문장
  }
  gallery: {
    images: string[]         // 사진 URL 배열
    objectPositions: string[] // 각 사진 크롭 위치(images와 동일 순서)
  }
  location: {
    venueName: string
    hall: string
    address: string
    lat: number
    lng: number
    mapQuery: string     // 지도 검색어
    transit: TransitInfo
    parking: string
  }
  money: AccountGroup[]
  info: InfoCard[]
  share: {
    description: string  // 카카오 공유 설명
    thumbnailUrl: string // 공유 썸네일 이미지 URL
  }
  rsvp: {
    enabled: boolean
  }
}

// Supabase invitations 테이블 한 행
export interface InvitationRow {
  id: string
  slug: string
  content: InvitationContent
  is_published: boolean
  created_at: string
  updated_at: string
}
