import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { makeStarterContent } from '@/lib/starterContent'

/* eslint-disable @typescript-eslint/no-explicit-any */

export const dynamic = 'force-dynamic'

// slug: 소문자/숫자/하이픈, 3~40자, 양끝은 영숫자
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/

type Role = 'master' | 'create'

// 제작비번(create): 친구에게 공유 — 생성만 가능
// 관리비번(master): 쩡이 전용 — 생성 + 전체 목록
function roleOf(pw: unknown): Role | null {
  if (typeof pw !== 'string' || !pw) return null
  const master = process.env.MASTER_ADMIN_PASSWORD
  const create = process.env.STUDIO_CREATE_PASSWORD
  if (master && pw === master) return 'master'
  if (create && pw === create) return 'create'
  return null
}

function anyPasswordConfigured(): boolean {
  return !!(process.env.MASTER_ADMIN_PASSWORD || process.env.STUDIO_CREATE_PASSWORD)
}

export async function POST(req: NextRequest) {
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: 'bad_request' }, { status: 400 }) }

  if (!anyPasswordConfigured()) {
    return NextResponse.json({ error: 'no_password' }, { status: 500 })
  }

  const role = roleOf(body.password)
  if (!role) return NextResponse.json({ error: 'invalid' }, { status: 401 })

  // 로그인 — 역할만 반환
  if (body.action === 'auth') {
    return NextResponse.json({ role })
  }

  const admin = getSupabaseAdmin()

  // 목록 조회 — 관리비번(master)만
  if (body.action === 'list') {
    if (role !== 'master') return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    const { data, error } = await admin
      .from('invitations')
      .select('slug, content, is_published, created_at')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('[studio] list error:', error)
      return NextResponse.json({ error: 'list_failed' }, { status: 500 })
    }
    const items = (data ?? []).map((r: any) => ({
      slug: r.slug,
      groomKo: r.content?.couple?.groomKo ?? '',
      brideKo: r.content?.couple?.brideKo ?? '',
      isPublished: r.is_published,
      createdAt: r.created_at,
    }))
    return NextResponse.json({ items })
  }

  // 새 커플 생성 — 제작비번/관리비번 모두 가능
  if (body.action === 'create') {
    const slug = String(body.slug ?? '').trim().toLowerCase()
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json({ error: 'bad_slug' }, { status: 400 })
    }
    const groomBirth = String(body.groomBirth ?? '').trim()
    const brideBirth = String(body.brideBirth ?? '').trim()
    if (!/^\d{8}$/.test(groomBirth) || !/^\d{8}$/.test(brideBirth)) {
      return NextResponse.json({ error: 'bad_birth' }, { status: 400 })
    }

    const content = makeStarterContent({
      groomEn: String(body.groomEn ?? ''),
      brideEn: String(body.brideEn ?? ''),
      groomKo: String(body.groomKo ?? ''),
      brideKo: String(body.brideKo ?? ''),
      iso: body.iso ? String(body.iso) : undefined,
    })

    const { error } = await admin.from('invitations').insert({
      slug,
      content,
      groom_birth: groomBirth,
      bride_birth: brideBirth,
      is_published: true,
    })

    if (error) {
      if ((error as any).code === '23505' || /duplicate|unique/i.test(error.message || '')) {
        return NextResponse.json({ error: 'slug_taken' }, { status: 409 })
      }
      console.error('[studio] create error:', error)
      return NextResponse.json({ error: 'create_failed' }, { status: 500 })
    }
    return NextResponse.json({ ok: true, slug })
  }

  return NextResponse.json({ error: 'bad_action' }, { status: 400 })
}
