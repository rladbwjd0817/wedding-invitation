import { redirect } from 'next/navigation'
import { SEED_SLUG } from '@/lib/invitations'

// 레거시 경로 — 시드 커플 청첩장으로 리다이렉트
export default function LegacyInvitation() {
  redirect(`/i/${SEED_SLUG}/invitation`)
}
