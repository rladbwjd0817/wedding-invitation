import { redirect } from 'next/navigation'
import { SEED_SLUG } from '@/lib/invitations'

export default function Home() {
  redirect(`/i/${SEED_SLUG}`)
}
