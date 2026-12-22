import type { InvitationContent } from './types'
import { GREETING_PRESETS } from './greetingPresets'

// YYYY-MM-DD → '2027. 10. 23. SAT'
function formatDisplay(iso: string): string {
  const parts = iso.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return ''
  const [y, m, d] = parts
  const wd = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(y, m - 1, d).getDay()]
  return `${y}. ${String(m).padStart(2, '0')}. ${String(d).padStart(2, '0')}. ${wd}`
}

export interface StarterInput {
  groomEn: string
  brideEn: string
  groomKo: string
  brideKo: string
  iso?: string // 예식일(YYYY-MM-DD) — 선택
}

// 새 커플 생성 시 기본 내용 템플릿.
// 신랑·신부가 관리자 화면에서 채워 넣을 수 있도록 뼈대를 만들어 둔다.
export function makeStarterContent(input: StarterInput): InvitationContent {
  const iso = input.iso && /^\d{4}-\d{2}-\d{2}$/.test(input.iso) ? input.iso : ''
  return {
    couple: {
      groomEn: input.groomEn.trim(),
      brideEn: input.brideEn.trim(),
      groomKo: input.groomKo.trim(),
      brideKo: input.brideKo.trim(),
    },
    date: {
      iso,
      display: iso ? formatDisplay(iso) : '',
      time: '오후 12시',
    },
    greeting: structuredClone(GREETING_PRESETS[0].greeting),
    gallery: {
      images: [],
      objectPositions: [],
    },
    location: {
      venueName: '',
      hall: '',
      address: '',
      lat: 0,
      lng: 0,
      mapQuery: '',
      transit: { lines: [], note: '' },
      parking: '',
    },
    money: [
      { label: '신랑측', accounts: [{ name: input.groomKo.trim(), bank: '', number: '' }] },
      { label: '신부측', accounts: [{ name: input.brideKo.trim(), bank: '', number: '' }] },
    ],
    info: [],
    share: {
      description: `${input.groomKo.trim()} ♥ ${input.brideKo.trim()} 결혼합니다`,
      thumbnailUrl: '',
    },
    rsvp: { enabled: true },
  }
}
