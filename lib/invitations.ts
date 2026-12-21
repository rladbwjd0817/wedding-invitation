import { supabase } from './supabase'
import type { InvitationRow } from './types'

// 별 컨셉 시드 커플 slug — 레거시 라우트 리다이렉트 대상
export const SEED_SLUG = 'yujeong-jaekeun'

// 발행된 청첩장 1건 조회 (공개 읽기, RLS: is_published=true 만)
export async function getInvitation(slug: string): Promise<InvitationRow | null> {
  const { data, error } = await supabase
    .from('invitations')
    .select('id, slug, content, is_published, created_at, updated_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  if (error) {
    console.error('[invitations] load error:', error)
    return null
  }
  return (data as InvitationRow | null) ?? null
}
