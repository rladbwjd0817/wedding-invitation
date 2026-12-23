'use client'

import { useState, use } from 'react'
import type { InvitationContent } from '@/lib/types'
import { GREETING_PRESETS } from '@/lib/greetingPresets'
import VenueSearch from '@/components/VenueSearch'

const INPUT =
  'w-full bg-warm-white/5 border border-warm-white/15 rounded-lg px-3 py-2.5 ' +
  'font-sans text-sm text-warm-white placeholder:text-warm-white/25 ' +
  'outline-none focus:border-gold/50 transition-colors'

const LABEL = 'block font-sans text-[11px] text-warm-white/45 mb-1 tracking-wide'

// YYYY-MM-DD → '2027. 10. 23. SAT'
function formatDisplay(iso: string): string {
  const parts = iso.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return ''
  const [y, m, d] = parts
  const wd = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(y, m - 1, d).getDay()]
  return `${y}. ${String(m).padStart(2, '0')}. ${String(d).padStart(2, '0')}. ${wd}`
}

// 저장 전 빈 줄/빈 항목 정리
function sanitize(c: InvitationContent): InvitationContent {
  const n = structuredClone(c)
  n.greeting.paragraphs = n.greeting.paragraphs.map(p => p).filter(p => p.trim() !== '')
  n.location.transit.lines = n.location.transit.lines.filter(l => l.trim() !== '')
  return n
}

// ── 공용 작은 컴포넌트 ─────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string
}) {
  return (
    <div>
      <label className={LABEL}>{label}</label>
      <input className={INPUT} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

function Area({ label, value, onChange, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number
}) {
  return (
    <div>
      <label className={LABEL}>{label}</label>
      <textarea className={INPUT + ' resize-y leading-relaxed'} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-warm-white/10 p-4 space-y-3" style={{ backgroundColor: '#2A2A2A' }}>
      <h2 className="font-serif text-base text-gold tracking-wide">{title}</h2>
      {children}
    </section>
  )
}

const SMALL_BTN = 'px-2.5 py-1 rounded font-sans text-[11px] border border-warm-white/15 text-warm-white/55 hover:text-warm-white/85 transition-colors'

// ── 페이지 ──────────────────────────────────────────────────────────────────
export default function CoupleAdminPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)

  // 인증
  const [groom, setGroom] = useState('')
  const [bride, setBride] = useState('')
  const [authed, setAuthed] = useState(false)
  const [authErr, setAuthErr] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  // 내용
  const [content, setContent] = useState<InvitationContent | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [saveErr, setSaveErr] = useState('')

  // 불변 갱신 헬퍼
  function update(fn: (draft: InvitationContent) => void) {
    setContent(prev => {
      if (!prev) return prev
      const next = structuredClone(prev)
      fn(next)
      return next
    })
    setSaveState('idle')
  }

  // 추천 문구(프리셋) 적용 — 기존 인사말이 있으면 확인 후 덮어쓴다.
  function applyPreset(g: InvitationContent['greeting']) {
    const g0 = content?.greeting
    const hasContent = !!g0 && (g0.paragraphs.some(p => p.trim()) || g0.emphasis.trim() || g0.closing.trim())
    if (hasContent && !window.confirm('현재 인사말을 추천 문구로 바꿀까요? 기존 내용은 지워져요.')) return
    update(d => { d.greeting = structuredClone(g) })
  }

  async function handleLogin() {
    setLoggingIn(true); setAuthErr('')
    try {
      const res = await fetch(`/api/invitations/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groomBirth: groom.trim(), brideBirth: bride.trim() }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setAuthErr(d.error === 'not_found' ? '청첩장을 찾을 수 없어요' : '생년월일이 올바르지 않아요')
        return
      }
      const d = await res.json()
      setContent(d.content as InvitationContent)
      setAuthed(true)
    } catch {
      setAuthErr('연결에 실패했어요. 잠시 후 다시 시도해주세요.')
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleSave() {
    if (!content) return
    setSaveState('saving'); setSaveErr('')
    try {
      const res = await fetch(`/api/invitations/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groomBirth: groom.trim(), brideBirth: bride.trim(), content: sanitize(content) }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setSaveErr(d.error === 'invalid' ? '인증이 만료됐어요. 새로고침 후 다시 로그인해주세요.' : '저장에 실패했어요.')
        setSaveState('error')
        return
      }
      setSaveState('saved')
    } catch {
      setSaveErr('연결에 실패했어요.')
      setSaveState('error')
    }
  }

  // ── 로그인 화면 ──────────────────────────────────────────────────────────────
  if (!authed || !content) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center px-6">
        <div className="w-full max-w-xs">
          <h1 className="font-serif text-2xl text-gold text-center tracking-wide mb-2">청첩장 관리</h1>
          <p className="font-sans text-xs text-warm-white/40 text-center mb-8 tracking-wider">
            신랑·신부 생년월일로 접속
          </p>
          <div className="space-y-3">
            <input
              type="password" inputMode="numeric" value={groom} maxLength={8}
              onChange={e => { setGroom(e.target.value.replace(/\D/g, '').slice(0, 8)); setAuthErr('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="신랑 생년월일 8자리 예: 19960315" className={INPUT} autoComplete="off"
            />
            <input
              type="password" inputMode="numeric" value={bride} maxLength={8}
              onChange={e => { setBride(e.target.value.replace(/\D/g, '').slice(0, 8)); setAuthErr('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="신부 생년월일 8자리 예: 19970823" className={INPUT} autoComplete="off"
            />
            {authErr && <p className="font-sans text-xs text-center" style={{ color: '#F87171' }}>{authErr}</p>}
            <button
              onClick={handleLogin}
              disabled={groom.length !== 8 || bride.length !== 8 || loggingIn}
              className="w-full py-3.5 rounded-lg bg-gold text-warm-white font-sans text-sm font-medium tracking-wide disabled:opacity-30 transition-opacity"
            >
              {loggingIn ? '확인 중…' : '확인'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── 편집 화면 ───────────────────────────────────────────────────────────────
  const c = content
  return (
    <div className="min-h-screen bg-charcoal px-4 py-8 pb-28">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex items-baseline justify-between">
          <h1 className="font-serif text-2xl text-gold tracking-wide">청첩장 편집</h1>
          <a href={`/i/${slug}/invitation`} target="_blank" rel="noopener noreferrer"
            className="font-sans text-xs text-warm-white/40 underline underline-offset-2">미리보기 ↗</a>
        </div>

        {/* 기본 정보 */}
        <Card title="기본 정보">
          <div className="grid grid-cols-2 gap-3">
            <Field label="신랑 영문" value={c.couple.groomEn} onChange={v => update(d => { d.couple.groomEn = v })} />
            <Field label="신부 영문" value={c.couple.brideEn} onChange={v => update(d => { d.couple.brideEn = v })} />
            <Field label="신랑 이름" value={c.couple.groomKo} onChange={v => update(d => { d.couple.groomKo = v })} />
            <Field label="신부 이름" value={c.couple.brideKo} onChange={v => update(d => { d.couple.brideKo = v })} />
          </div>
          <div>
            <label className={LABEL}>예식 날짜</label>
            <input type="date" className={INPUT} value={c.date.iso}
              onChange={e => update(d => { d.date.iso = e.target.value; d.date.display = formatDisplay(e.target.value) || d.date.display })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="표시 날짜" value={c.date.display} onChange={v => update(d => { d.date.display = v })} placeholder="2027. 10. 23. SAT" />
            <Field label="예식 시간" value={c.date.time} onChange={v => update(d => { d.date.time = v })} placeholder="오후 12시" />
          </div>
        </Card>

        {/* 인사말 */}
        <Card title="인사말">
          <div className="rounded-lg border border-gold/25 p-3 space-y-2" style={{ backgroundColor: 'rgba(184,149,106,0.06)' }}>
            <p className="font-sans text-[11px] text-gold/80 tracking-wide">추천 문구 불러오기</p>
            <div className="flex flex-wrap gap-2">
              {GREETING_PRESETS.map(p => (
                <button key={p.name} type="button" className={SMALL_BTN} onClick={() => applyPreset(p.greeting)}>
                  {p.name}
                </button>
              ))}
            </div>
            <p className="font-sans text-[11px] text-warm-white/35">마음에 드는 문구를 고르고, 아래에서 자유롭게 고칠 수 있어요.</p>
          </div>
          {c.greeting.paragraphs.map((p, i) => (
            <div key={i} className="relative">
              <Area label={`문단 ${i + 1}`} value={p} rows={3}
                onChange={v => update(d => { d.greeting.paragraphs[i] = v })} />
              <button className={SMALL_BTN + ' absolute top-0 right-0'}
                onClick={() => update(d => { d.greeting.paragraphs.splice(i, 1) })}>삭제</button>
            </div>
          ))}
          <button className={SMALL_BTN} onClick={() => update(d => { d.greeting.paragraphs.push('') })}>+ 문단 추가</button>
          <Area label="강조 문단 (골드)" value={c.greeting.emphasis} rows={3} onChange={v => update(d => { d.greeting.emphasis = v })} />
          <Area label="마무리 문장" value={c.greeting.closing} rows={2} onChange={v => update(d => { d.greeting.closing = v })} />
        </Card>

        {/* 오시는 길 */}
        <Card title="오시는 길">
          <VenueSearch onPick={v => update(d => {
            d.location.venueName = v.venueName
            d.location.hall = v.hall
            d.location.address = v.address
            d.location.lat = v.lat
            d.location.lng = v.lng
            d.location.mapQuery = v.mapQuery
            if (v.transitLine) {
              const lines = d.location.transit.lines.filter(l => l.trim() !== '')
              if (!lines.includes(v.transitLine)) d.location.transit.lines = [v.transitLine, ...lines]
            }
          })} />
          <Field label="예식장 이름" value={c.location.venueName} onChange={v => update(d => { d.location.venueName = v })} />
          <Field label="홀" value={c.location.hall} onChange={v => update(d => { d.location.hall = v })} />
          <Field label="주소" value={c.location.address} onChange={v => update(d => { d.location.address = v })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="위도(lat)" value={String(c.location.lat)} onChange={v => update(d => { d.location.lat = parseFloat(v) || 0 })} />
            <Field label="경도(lng)" value={String(c.location.lng)} onChange={v => update(d => { d.location.lng = parseFloat(v) || 0 })} />
          </div>
          <Field label="지도 검색어" value={c.location.mapQuery} onChange={v => update(d => { d.location.mapQuery = v })} />
          <Area label="대중교통 (한 줄에 하나씩)" rows={3}
            value={c.location.transit.lines.join('\n')}
            onChange={v => update(d => { d.location.transit.lines = v.split('\n') })} />
          <Field label="하차 안내" value={c.location.transit.note} onChange={v => update(d => { d.location.transit.note = v })} />
          <Field label="주차 안내" value={c.location.parking} onChange={v => update(d => { d.location.parking = v })} />
        </Card>

        {/* 마음 전하기 (계좌) */}
        <Card title="마음 전하기 (계좌)">
          {c.money.map((group, gi) => (
            <div key={gi} className="rounded-lg border border-warm-white/10 p-3 space-y-3">
              <div className="flex items-center gap-2">
                <input className={INPUT} value={group.label} onChange={e => update(d => { d.money[gi].label = e.target.value })} placeholder="신랑측" />
                <button className={SMALL_BTN} onClick={() => update(d => { d.money.splice(gi, 1) })}>그룹삭제</button>
              </div>
              {group.accounts.map((acc, ai) => (
                <div key={ai} className="grid grid-cols-3 gap-2 items-center">
                  <input className={INPUT} value={acc.name} onChange={e => update(d => { d.money[gi].accounts[ai].name = e.target.value })} placeholder="이름" />
                  <input className={INPUT} value={acc.bank} onChange={e => update(d => { d.money[gi].accounts[ai].bank = e.target.value })} placeholder="은행" />
                  <div className="flex items-center gap-1">
                    <input className={INPUT} value={acc.number} onChange={e => update(d => { d.money[gi].accounts[ai].number = e.target.value })} placeholder="계좌번호" />
                    <button className={SMALL_BTN} onClick={() => update(d => { d.money[gi].accounts.splice(ai, 1) })}>✕</button>
                  </div>
                </div>
              ))}
              <button className={SMALL_BTN} onClick={() => update(d => { d.money[gi].accounts.push({ name: '', bank: '', number: '' }) })}>+ 계좌 추가</button>
            </div>
          ))}
          <button className={SMALL_BTN} onClick={() => update(d => { d.money.push({ label: '', accounts: [{ name: '', bank: '', number: '' }] }) })}>+ 그룹 추가</button>
        </Card>

        {/* 추가 안내 */}
        <Card title="추가 안내 (화동 등)">
          {c.info.map((card, i) => (
            <div key={i} className="rounded-lg border border-warm-white/10 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input className={INPUT} value={card.title} onChange={e => update(d => { d.info[i].title = e.target.value })} placeholder="🌸 화동 소개" />
                <button className={SMALL_BTN} onClick={() => update(d => { d.info.splice(i, 1) })}>삭제</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input className={INPUT} value={card.name} onChange={e => update(d => { d.info[i].name = e.target.value })} placeholder="이름" />
                <input className={INPUT} value={card.relation} onChange={e => update(d => { d.info[i].relation = e.target.value })} placeholder="관계" />
              </div>
              <textarea className={INPUT + ' resize-y'} rows={2} value={card.message} onChange={e => update(d => { d.info[i].message = e.target.value })} placeholder="안내 문구" />
            </div>
          ))}
          <button className={SMALL_BTN} onClick={() => update(d => { d.info.push({ title: '', name: '', relation: '', message: '' }) })}>+ 안내 추가</button>
        </Card>

        {/* 공유 */}
        <Card title="공유 (카카오톡)">
          <Field label="공유 설명" value={c.share.description} onChange={v => update(d => { d.share.description = v })} />
          <Field label="썸네일 이미지 URL" value={c.share.thumbnailUrl} onChange={v => update(d => { d.share.thumbnailUrl = v })} />
        </Card>

        {/* RSVP */}
        <Card title="참석 의사(RSVP)">
          <label className="flex items-center gap-2 font-sans text-sm text-warm-white/75">
            <input type="checkbox" checked={c.rsvp?.enabled !== false}
              onChange={e => update(d => { d.rsvp = { enabled: e.target.checked } })} />
            RSVP 팝업 사용
          </label>
        </Card>

        <p className="font-sans text-[11px] text-warm-white/30 text-center">
          갤러리 사진 편집은 다음 업데이트(사진 업로드)에서 제공돼요.
        </p>
      </div>

      {/* 저장 바 (고정) */}
      <div className="fixed bottom-0 left-0 right-0 bg-charcoal/95 border-t border-warm-white/10 px-4 py-3 backdrop-blur">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <span className="font-sans text-xs flex-1" style={{
            color: saveState === 'saved' ? '#86EFAC' : saveState === 'error' ? '#F87171' : 'rgba(250,248,243,0.4)'
          }}>
            {saveState === 'saved' ? '저장됐어요 ✓' : saveState === 'error' ? saveErr : saveState === 'saving' ? '저장 중…' : '변경 후 저장을 눌러주세요'}
          </span>
          <button
            onClick={handleSave}
            disabled={saveState === 'saving'}
            className="px-6 py-2.5 rounded-lg bg-gold text-warm-white font-sans text-sm font-medium tracking-wide disabled:opacity-40 transition-opacity"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  )
}
