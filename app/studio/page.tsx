'use client'

import { useState } from 'react'

const INPUT =
  'w-full bg-warm-white/5 border border-warm-white/15 rounded-lg px-3 py-2.5 ' +
  'font-sans text-sm text-warm-white placeholder:text-warm-white/25 ' +
  'outline-none focus:border-gold/50 transition-colors'
const LABEL = 'block font-sans text-[11px] text-warm-white/45 mb-1 tracking-wide'
const SMALL_BTN = 'px-2.5 py-1 rounded font-sans text-[11px] border border-warm-white/15 text-warm-white/55 hover:text-warm-white/85 transition-colors'

interface ListItem {
  slug: string
  groomKo: string
  brideKo: string
  isPublished: boolean
  createdAt: string
}

interface CreatedInfo {
  slug: string
  groomBirth: string
  brideBirth: string
}

function Field({ label, value, onChange, placeholder, type = 'text', inputMode, maxLength }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string
  type?: string; inputMode?: 'numeric' | 'text'; maxLength?: number
}) {
  return (
    <div>
      <label className={LABEL}>{label}</label>
      <input
        className={INPUT} value={value} placeholder={placeholder} type={type}
        inputMode={inputMode} maxLength={maxLength}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}

export default function StudioPage() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [role, setRole] = useState<'master' | 'create' | null>(null)
  const [authErr, setAuthErr] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [items, setItems] = useState<ListItem[]>([])

  // 생성 폼
  const [slug, setSlug] = useState('')
  const [groomEn, setGroomEn] = useState('')
  const [brideEn, setBrideEn] = useState('')
  const [groomKo, setGroomKo] = useState('')
  const [brideKo, setBrideKo] = useState('')
  const [groomBirth, setGroomBirth] = useState('')
  const [brideBirth, setBrideBirth] = useState('')
  const [iso, setIso] = useState('')
  const [creating, setCreating] = useState(false)
  const [createErr, setCreateErr] = useState('')
  const [created, setCreated] = useState<CreatedInfo | null>(null)

  async function fetchList(pw: string) {
    const res = await fetch('/api/studio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list', password: pw }),
    })
    if (!res.ok) throw res
    const d = await res.json()
    setItems(d.items ?? [])
  }

  async function handleLogin() {
    setLoggingIn(true); setAuthErr('')
    try {
      const res = await fetch('/api/studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'auth', password }),
      })
      if (!res.ok) {
        if (res.status === 500) setAuthErr('서버에 비밀번호가 설정되지 않았어요(STUDIO_CREATE_PASSWORD / MASTER_ADMIN_PASSWORD).')
        else setAuthErr('비밀번호가 올바르지 않아요.')
        return
      }
      const d = await res.json()
      setRole(d.role)
      setAuthed(true)
      if (d.role === 'master') fetchList(password).catch(() => {})
    } catch {
      setAuthErr('연결에 실패했어요. 잠시 후 다시 시도해주세요.')
    } finally {
      setLoggingIn(false)
    }
  }

  function genSlug() {
    const s = `${groomEn}-${brideEn}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    setSlug(s)
  }

  async function handleCreate() {
    setCreating(true); setCreateErr(''); setCreated(null)
    try {
      const res = await fetch('/api/studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create', password,
          slug, groomEn, brideEn, groomKo, brideKo, groomBirth, brideBirth,
          iso: iso || undefined,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        const msg: Record<string, string> = {
          bad_slug: '주소(slug)는 영문 소문자·숫자·하이픈 3~40자여야 해요.',
          bad_birth: '생년월일은 8자리 숫자여야 해요.',
          slug_taken: '이미 사용 중인 주소예요. 다른 주소를 써주세요.',
          invalid: '마스터 비밀번호가 만료됐어요. 새로고침 후 다시 로그인해주세요.',
        }
        setCreateErr(msg[d.error] ?? '생성에 실패했어요.')
        return
      }
      setCreated({ slug, groomBirth, brideBirth })
      // 폼 초기화(비번·목록 유지)
      setSlug(''); setGroomEn(''); setBrideEn(''); setGroomKo(''); setBrideKo('')
      setGroomBirth(''); setBrideBirth(''); setIso('')
      fetchList(password).catch(() => {})
    } catch {
      setCreateErr('연결에 실패했어요.')
    } finally {
      setCreating(false)
    }
  }

  function copy(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {})
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  // ── 로그인 ──────────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center px-6">
        <div className="w-full max-w-xs">
          <h1 className="font-serif text-2xl text-gold text-center tracking-wide mb-2">청첩장 제작실</h1>
          <p className="font-sans text-xs text-warm-white/40 text-center mb-8 tracking-wider">제작 비밀번호로 접속</p>
          <div className="space-y-3">
            <input
              type="password" value={password} className={INPUT} autoComplete="off"
              onChange={e => { setPassword(e.target.value); setAuthErr('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="비밀번호"
            />
            {authErr && <p className="font-sans text-xs text-center" style={{ color: '#F87171' }}>{authErr}</p>}
            <button
              onClick={handleLogin} disabled={!password || loggingIn}
              className="w-full py-3.5 rounded-lg bg-gold text-warm-white font-sans text-sm font-medium tracking-wide disabled:opacity-30 transition-opacity"
            >
              {loggingIn ? '확인 중…' : '확인'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── 제작실 ──────────────────────────────────────────────────────────────────
  const canCreate =
    /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug) &&
    /^\d{8}$/.test(groomBirth) && /^\d{8}$/.test(brideBirth) &&
    groomKo.trim() && brideKo.trim()

  return (
    <div className="min-h-screen bg-charcoal px-4 py-8">
      <div className="max-w-lg mx-auto space-y-5">
        <h1 className="font-serif text-2xl text-gold tracking-wide">청첩장 제작실</h1>

        {/* 생성 완료 안내 */}
        {created && (
          <section className="rounded-xl border border-gold/40 p-4 space-y-3" style={{ backgroundColor: 'rgba(184,149,106,0.1)' }}>
            <h2 className="font-serif text-base text-gold">✓ 새 청첩장이 만들어졌어요</h2>
            <p className="font-sans text-xs text-warm-white/55 leading-relaxed">
              아래 정보를 신랑·신부에게 전달하세요. <b className="text-warm-white/80">관리자 주소</b>에서 생년월일로 로그인해 내용을 채우면 돼요.
            </p>
            <div className="space-y-2">
              <div>
                <label className={LABEL}>신랑·신부용 관리자 주소 (내용 편집)</label>
                <div className="flex items-center gap-2">
                  <input readOnly className={INPUT} value={`${origin}/i/${created.slug}/admin`} />
                  <button className={SMALL_BTN + ' shrink-0'} onClick={() => copy(`${origin}/i/${created.slug}/admin`)}>복사</button>
                </div>
              </div>
              <div>
                <label className={LABEL}>청첩장 주소 (하객용)</label>
                <div className="flex items-center gap-2">
                  <input readOnly className={INPUT} value={`${origin}/i/${created.slug}`} />
                  <button className={SMALL_BTN + ' shrink-0'} onClick={() => copy(`${origin}/i/${created.slug}`)}>복사</button>
                </div>
              </div>
              <p className="font-sans text-xs text-warm-white/55">
                관리자 로그인 비밀번호 = <b className="text-warm-white/80">신랑 {created.groomBirth} · 신부 {created.brideBirth}</b> (생년월일 8자리)
              </p>
            </div>
          </section>
        )}

        {/* 새 커플 만들기 */}
        <section className="rounded-xl border border-warm-white/10 p-4 space-y-3" style={{ backgroundColor: '#2A2A2A' }}>
          <h2 className="font-serif text-base text-gold tracking-wide">새 청첩장 만들기</h2>

          <div className="grid grid-cols-2 gap-3">
            <Field label="신랑 이름" value={groomKo} onChange={setGroomKo} placeholder="홍길동" />
            <Field label="신부 이름" value={brideKo} onChange={setBrideKo} placeholder="김영희" />
            <Field label="신랑 영문" value={groomEn} onChange={setGroomEn} placeholder="GILDONG" />
            <Field label="신부 영문" value={brideEn} onChange={setBrideEn} placeholder="YOUNGHEE" />
          </div>

          <div>
            <label className={LABEL}>청첩장 주소 (slug) — 영문 소문자·숫자·하이픈</label>
            <div className="flex items-center gap-2">
              <input className={INPUT} value={slug}
                onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="gildong-younghee" />
              <button className={SMALL_BTN + ' shrink-0'} onClick={genSlug}>이름에서</button>
            </div>
            {slug && <p className="font-sans text-[11px] text-warm-white/35 mt-1">{origin}/i/{slug}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="신랑 생년월일 8자리" value={groomBirth} inputMode="numeric" maxLength={8}
              onChange={v => setGroomBirth(v.replace(/\D/g, '').slice(0, 8))} placeholder="19960315" />
            <Field label="신부 생년월일 8자리" value={brideBirth} inputMode="numeric" maxLength={8}
              onChange={v => setBrideBirth(v.replace(/\D/g, '').slice(0, 8))} placeholder="19970823" />
          </div>
          <p className="font-sans text-[11px] text-warm-white/35 -mt-1">생년월일은 신랑·신부가 관리자로 로그인할 비밀번호가 돼요.</p>

          <div>
            <label className={LABEL}>예식일 (선택)</label>
            <input type="date" className={INPUT} value={iso} onChange={e => setIso(e.target.value)} />
          </div>

          {createErr && <p className="font-sans text-xs" style={{ color: '#F87171' }}>{createErr}</p>}

          <button
            onClick={handleCreate} disabled={!canCreate || creating}
            className="w-full py-3 rounded-lg bg-gold text-warm-white font-sans text-sm font-medium tracking-wide disabled:opacity-30 transition-opacity"
          >
            {creating ? '만드는 중…' : '청첩장 만들기'}
          </button>
        </section>

        {/* 목록 — 관리비번(master)으로 접속했을 때만 */}
        {role === 'master' && (
        <section className="rounded-xl border border-warm-white/10 p-4 space-y-2" style={{ backgroundColor: '#2A2A2A' }}>
          <h2 className="font-serif text-base text-gold tracking-wide">만든 청첩장 ({items.length})</h2>
          {items.length === 0 && <p className="font-sans text-xs text-warm-white/40">아직 없어요.</p>}
          {items.map(it => (
            <div key={it.slug} className="rounded-lg border border-warm-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-sans text-sm text-warm-white truncate">
                  {it.groomKo || '신랑'} · {it.brideKo || '신부'}
                  {!it.isPublished && <span className="ml-2 text-[10px] text-warm-white/40">비공개</span>}
                </p>
                <p className="font-sans text-[11px] text-warm-white/35 truncate">/i/{it.slug}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a className={SMALL_BTN} href={`/i/${it.slug}`} target="_blank" rel="noopener noreferrer">청첩장</a>
                <a className={SMALL_BTN} href={`/i/${it.slug}/admin`} target="_blank" rel="noopener noreferrer">편집</a>
              </div>
            </div>
          ))}
        </section>
        )}
      </div>
    </div>
  )
}
