import Star from '@/components/Star'
import type { InvitationContent } from '@/lib/types'

export default function GreetingSection({ greeting }: { greeting: InvitationContent['greeting'] }) {
  return (
    <section className="py-20 px-8 bg-charcoal text-center">
      {/* 별 + 양옆 골드 라인 */}
      <div className="flex items-center justify-center gap-3 mb-10">
        <span style={{ display: 'block', width: 40, height: 0.5, background: '#B8956A' }} />
        <Star color="#D4B896" duration={3.8} delay={0.8} className="w-5 h-5" />
        <span style={{ display: 'block', width: 40, height: 0.5, background: '#B8956A' }} />
      </div>

      {/* 인사말 본문 */}
      <div
        className="font-serif text-warm-white text-sm tracking-wide max-w-[320px] mx-auto"
        style={{ lineHeight: 2.1 }}
      >
        {greeting.paragraphs.map((p, i) => (
          <div key={i}>
            {i > 0 && <p className="mt-1.5" style={{ color: '#B8956A', fontSize: 10 }}>✦</p>}
            <p className={i > 0 ? 'mt-1.5' : ''} style={{ whiteSpace: 'pre-line' }}>{p}</p>
          </div>
        ))}

        {greeting.emphasis && (
          <>
            <p className="mt-1.5" style={{ color: '#B8956A', fontSize: 10 }}>✦</p>
            <p className="mt-1.5 text-base" style={{ color: '#D4B896', whiteSpace: 'pre-line' }}>
              {greeting.emphasis}
            </p>
          </>
        )}

        {greeting.closing && (
          <>
            <p className="mt-1.5" style={{ color: '#B8956A', fontSize: 10 }}>✦</p>
            <p className="mt-1.5" style={{ whiteSpace: 'pre-line' }}>{greeting.closing}</p>
          </>
        )}
      </div>
    </section>
  )
}
