import type { InvitationContent } from '@/lib/types'

interface InfoCardProps {
  title: string
  children: React.ReactNode
}

function InfoCard({ title, children }: InfoCardProps) {
  return (
    <div
      className="border-[0.5px] border-gold rounded-xl px-5 py-4"
      style={{ backgroundColor: '#2A2A2A' }}
    >
      <p className="font-sans text-xs text-gold font-medium mb-3">{title}</p>
      {children}
    </div>
  )
}

export default function InfoSection({ cards }: { cards: InvitationContent['info'] }) {
  if (!cards || cards.length === 0) return null

  return (
    <section className="py-16 px-6 bg-charcoal">
      {/* 섹션 제목 */}
      <div className="text-center mb-10">
        <h2 className="font-serif text-2xl text-gold tracking-wide">A Little Guide</h2>
        <p className="font-sans text-xs text-warm-white/60 mt-2 tracking-[0.15em]">추가 안내</p>
      </div>

      {/* 안내 카드 목록 */}
      <div className="space-y-4">
        {cards.map((card, i) => (
          <InfoCard key={i} title={card.title}>
            <p className="font-sans text-sm text-warm-white/90 font-medium">{card.name}</p>
            {card.relation && (
              <p className="font-sans text-xs text-warm-white/45 mt-0.5 mb-3">{card.relation}</p>
            )}
            <p
              className="font-sans text-xs text-warm-white/65 leading-relaxed"
              style={{ whiteSpace: 'pre-line' }}
            >
              {card.message}
            </p>
          </InfoCard>
        ))}
      </div>
    </section>
  )
}
