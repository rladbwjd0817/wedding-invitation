import { notFound } from 'next/navigation'
import { getInvitation } from '@/lib/invitations'
import LandingView from '@/components/LandingView'

export const dynamic = 'force-dynamic'

export default async function InvitationLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const inv = await getInvitation(slug)
  if (!inv) notFound()

  return <LandingView slug={slug} />
}
