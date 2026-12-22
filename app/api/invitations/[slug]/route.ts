import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

// 생년월일로 해당 커플 행을 검증한다.
async function verify(slug: string, groomBirth: unknown, brideBirth: unknown) {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('invitations')
    .select('id, content, groom_birth, bride_birth, is_published')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !data) return { ok: false as const, status: 404 }

  const g = String(groomBirth ?? '').trim()
  const b = String(brideBirth ?? '').trim()
  if (!g || !b || g !== (data.groom_birth ?? '') || b !== (data.bride_birth ?? '')) {
    return { ok: false as const, status: 401 }
  }
  return { ok: true as const, row: data }
}

// 로그인 — 생년월일 검증 후 현재 내용을 반환 (미발행 포함)
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let body: { groomBirth?: string; brideBirth?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'bad_request' }, { status: 400 }) }

  const v = await verify(slug, body.groomBirth, body.brideBirth)
  if (!v.ok) {
    return NextResponse.json(
      { error: v.status === 404 ? 'not_found' : 'invalid' },
      { status: v.status }
    )
  }
  return NextResponse.json({ content: v.row.content, isPublished: v.row.is_published })
}

// 저장 — 생년월일 검증 후 content 업데이트
export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let body: { groomBirth?: string; brideBirth?: string; content?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'bad_request' }, { status: 400 }) }

  const v = await verify(slug, body.groomBirth, body.brideBirth)
  if (!v.ok) {
    return NextResponse.json(
      { error: v.status === 404 ? 'not_found' : 'invalid' },
      { status: v.status }
    )
  }
  if (!body.content || typeof body.content !== 'object') {
    return NextResponse.json({ error: 'bad_content' }, { status: 400 })
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from('invitations')
    .update({ content: body.content })
    .eq('slug', slug)

  if (error) {
    console.error('[api] save error:', error)
    return NextResponse.json({ error: 'save_failed' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
