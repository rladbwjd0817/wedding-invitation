import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 서버 전용 Supabase 클라이언트 (service-role 키).
// 절대 클라이언트 번들에 import 하지 말 것 — Route Handler / Server Component 에서만 사용.
// 관리자 저장, 새 커플 생성, 스토리지 업로드 등 쓰기 작업에 사용한다.

let _admin: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (_admin) return _admin

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      'Supabase 서버 환경변수가 없습니다. SUPABASE_SERVICE_ROLE_KEY 를 .env.local / Vercel 에 설정하세요.'
    )
  }

  _admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return _admin
}
