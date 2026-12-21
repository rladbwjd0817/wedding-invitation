import { notFound } from 'next/navigation'
import { getInvitation } from '@/lib/invitations'
import InvitationView from '@/components/InvitationView'

export const dynamic = 'force-dynamic'

export default async function CoupleInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const inv = await getInvitation(slug)
  if (!inv) notFound()

  return <InvitationView content={inv.content} invitationId={inv.id} slug={slug} />
}
