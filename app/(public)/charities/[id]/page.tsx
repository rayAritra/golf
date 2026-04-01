import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Calendar, Globe, Heart, ArrowRight } from 'lucide-react'
import { notFound } from 'next/navigation'

export default async function CharityProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: charity } = await supabase
    .from('charities')
    .select('*')
    .eq('id', id)
    .single()

  if (!charity) return notFound()

  // upcoming_events is a JSONB array: [{ title, date, description }]
  const events: Array<{ title: string; date: string; description: string }> =
    Array.isArray(charity.upcoming_events) ? charity.upcoming_events : []

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white font-sans pt-24 pb-24 selection:bg-[#00C896]/30">

      {/* Hero */}
      <div className="relative h-[40vh] min-h-[380px] w-full bg-black border-y border-[#222228]">
        {charity.image_url && (
          <img
            src={charity.image_url}
            alt={charity.name}
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/50 to-transparent" />

        <div className="max-w-4xl mx-auto px-6 h-full relative z-10 flex flex-col justify-end pb-12">
          {charity.is_featured && (
            <div className="mb-4 text-[#00C896] text-xs font-bold uppercase tracking-widest bg-[#00C896]/10 w-fit px-3 py-1 rounded-full border border-[#00C896]/30">
              Featured Partner
            </div>
          )}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-syne font-bold tracking-tighter text-white drop-shadow-lg">
            {charity.name}
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mt-12 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="md:col-span-2 space-y-12">
          <section>
            <h2 className="text-3xl font-syne font-bold border-b border-[#222228] pb-4 mb-6">About the Mission</h2>
            <p className="text-gray-400 text-lg leading-relaxed whitespace-pre-wrap">{charity.description}</p>
          </section>

          <section>
            <h2 className="text-3xl font-syne font-bold border-b border-[#222228] pb-4 mb-6">Upcoming Events</h2>
            {events.length === 0 ? (
              <p className="text-gray-500 italic">No upcoming events listed.</p>
            ) : (
              <div className="space-y-4">
                {events.map((evt, i) => (
                  <Card key={i} className="bg-[#15151A] border-[#222228]">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-white mb-2">{evt.title}</h3>
                      <div className="flex gap-4 text-xs font-medium text-emerald-500 mb-4 uppercase tracking-widest">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          {new Date(evt.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm">{evt.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-24 border-[#00C896]/30 overflow-hidden shadow-[0_0_40px_rgba(0,200,150,0.1)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#00C896]/20 blur-[60px] pointer-events-none rounded-full" />
            <CardContent className="p-8 relative z-10 flex flex-col items-center text-center">
              <Heart className="w-12 h-12 text-[#00C896] mb-6" />
              <h3 className="text-xl font-syne font-bold text-white mb-2">Fund This Organisation</h3>
              <p className="text-sm text-gray-400 mb-8 leading-relaxed">
                Direct 10–100% of your subscription to {charity.name}.
              </p>

              <Link
                href={`/signup?charity=${charity.id}`}
                className="w-full text-center py-4 bg-[#00C896] text-[#0A0A0F] font-bold rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2"
              >
                Select This Charity <ArrowRight className="w-4 h-4" />
              </Link>

              {charity.website_url && (
                <a
                  href={charity.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full mt-4 text-center py-4 bg-transparent border border-[#222228] text-white hover:bg-white/5 font-bold rounded-full transition-colors flex items-center justify-center gap-2"
                >
                  <Globe className="w-4 h-4" /> Official Website
                </a>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
