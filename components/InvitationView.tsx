import IntroSection from '@/components/sections/IntroSection'
import GreetingSection from '@/components/sections/GreetingSection'
import GallerySection from '@/components/sections/GallerySection'
import CalendarSection from '@/components/sections/CalendarSection'
import LocationSection from '@/components/sections/LocationSection'
import MoneySection from '@/components/sections/MoneySection'
import MessageSection from '@/components/sections/MessageSection'
import InfoSection from '@/components/sections/InfoSection'
import ShareSection from '@/components/sections/ShareSection'
import RsvpPopup from '@/components/RsvpPopup'
import Reveal from '@/components/Reveal'
import type { InvitationContent } from '@/lib/types'

const divider = <hr className="border-charcoal/10 mx-6" />

interface InvitationViewProps {
  content: InvitationContent
  invitationId: string
  slug: string
}

export default function InvitationView({ content, slug }: InvitationViewProps) {
  const title = `${content.couple.brideEn} · ${content.couple.groomEn}`
  const dateLine = `${content.date.display} · ${content.date.time}`

  return (
    <div className="min-h-screen bg-warm-white">
      {/* 모바일 기준 컨테이너 — 데스크탑에서는 가운데 정렬 */}
      <div className="mx-auto w-full max-w-[420px] bg-warm-white">
        <Reveal><IntroSection couple={content.couple} date={content.date} /></Reveal>
        {divider}
        <Reveal delay={180}><GreetingSection greeting={content.greeting} /></Reveal>
        {divider}
        <Reveal><GallerySection images={content.gallery.images} objectPositions={content.gallery.objectPositions} /></Reveal>
        <div id="rsvp-trigger" />
        {divider}
        <Reveal><CalendarSection date={content.date} /></Reveal>
        {divider}
        <Reveal><LocationSection location={content.location} dateLine={dateLine} /></Reveal>
        {divider}
        <Reveal><MoneySection groups={content.money} /></Reveal>
        {divider}
        <Reveal><MessageSection /></Reveal>
        {divider}
        <Reveal><InfoSection cards={content.info} /></Reveal>
      </div>
      <Reveal><ShareSection slug={slug} title={title} share={content.share} /></Reveal>
      {content.rsvp?.enabled !== false && <RsvpPopup />}
    </div>
  )
}
