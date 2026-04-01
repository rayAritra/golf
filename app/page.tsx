import Link from 'next/link'
import { Heart, Activity, Gift, ArrowRight, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: featuredCharity } = await supabase
    .from('charities')
    .select('*')
    .eq('is_featured', true)
    .limit(1)
    .single()

  const { data: charityPreview } = await supabase
    .from('charities')
    .select('*')
    .neq('id', featuredCharity?.id || '0')
    .limit(3)

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white font-sans overflow-x-hidden selection:bg-[#00C896]/30">
      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 py-4 px-6 md:px-12 flex justify-between items-center bg-[#0A0A0F]/80 backdrop-blur-md border-b border-[#222228]/50">
        <Link href="/" className="font-syne font-bold text-2xl tracking-tight text-white flex items-center gap-2 group">
          <span className="w-8 h-8 rounded-full bg-[#00C896] flex items-center justify-center text-[#0A0A0F] group-hover:scale-105 transition-transform shadow-[0_0_15px_rgba(0,200,150,0.5)]">
            <Heart className="w-4 h-4 fill-current" />
          </span>
          ImpactGolf
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/how-it-works" className="text-sm font-medium text-gray-400 hover:text-white hidden sm:block transition-colors">How it Works</Link>
          <Link href="/charities" className="text-sm font-medium text-gray-400 hover:text-white hidden sm:block transition-colors">Charities</Link>
          <div className="w-px h-4 bg-[#222228] hidden sm:block"></div>
          <Link href="/login" className="text-sm font-medium text-white hover:text-[#00C896] transition-colors">Sign in</Link>
          <Link href="/signup" className="text-sm font-medium bg-[#00C896] text-[#0A0A0F] px-5 py-2 rounded-full hover:bg-[#00C896]/90 transition-colors shadow-[0_0_15px_rgba(0,200,150,0.3)]">
            Start Playing
          </Link>
        </nav>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative pt-40 pb-20 px-6 md:px-12 flex flex-col items-center justify-center text-center min-h-[90vh]">
          {/* Abstract background shapes */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#00C896]/10 rounded-full blur-[120px] -z-10 pointer-events-none opacity-50 mix-blend-screen animate-pulse"></div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896] text-sm font-medium mb-8">
            <ShieldCheck className="w-4 h-4" />
            Every Swing Creates Change
          </div>

          <h1 className="font-syne text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-white max-w-4xl text-pretty leading-[1.1]">
            Turn Your Scores Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C896] to-emerald-300">Global Impact</span>
          </h1>
          
          <p className="mt-8 text-lg md:text-xl text-gray-400 max-w-2xl font-medium leading-relaxed">
            The modern subscription platform where your monthly play funds vital causes. 
            Enter your Stableford scores, support your active charity, and win massive monthly draws.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md mx-auto">
            <Link href="/signup" className="w-full sm:w-auto text-center px-8 py-4 bg-[#00C896] text-[#0A0A0F] font-bold rounded-full hover:bg-[#00C896]/90 hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,200,150,0.4)] text-lg flex items-center justify-center gap-2">
              Start Playing For Good
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/how-it-works" className="w-full sm:w-auto text-center px-8 py-4 bg-transparent border-2 border-[#222228] text-white hover:border-[#00C896] transition-colors font-bold rounded-full text-lg">
              How It Works
            </Link>
          </div>
        </section>

        {/* IMPACT COUNTERS */}
        <section className="py-12 px-6 md:px-12 bg-black/40 border-y border-[#222228]">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-around gap-8 text-center">
             <div>
                <div className="text-4xl md:text-5xl font-syne font-bold text-[#00C896] mb-2">$1.2M+</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">Donated to Charity</div>
             </div>
             <div className="w-full md:w-px h-px md:h-16 bg-[#222228]"></div>
             <div>
                <div className="text-4xl md:text-5xl font-syne font-bold text-white mb-2">4,500+</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">Active Members</div>
             </div>
             <div className="w-full md:w-px h-px md:h-16 bg-[#222228]"></div>
             <div>
                <div className="text-4xl md:text-5xl font-syne font-bold text-[#00C896] mb-2">$450k+</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">In Prizes Awarded</div>
             </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-24 px-6 md:px-12 relative overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-syne text-4xl md:text-5xl font-bold text-white tracking-tight">How the Platform Works</h2>
              <p className="text-gray-400 mt-4 max-w-xl mx-auto leading-relaxed">Three simple steps to combine your love for the game with profound charitable giving.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
              <div className="bg-[#15151A] border border-[#222228] rounded-2xl p-8 hover:border-[#00C896]/50 transition-colors group">
                <div className="w-14 h-14 bg-[#00C896]/10 rounded-xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                  <Heart className="w-7 h-7 text-[#00C896]" />
                </div>
                <h3 className="font-syne text-2xl font-bold text-white mb-3">1. Subscribe & Give</h3>
                <p className="text-gray-400 leading-relaxed">
                  Join our monthly plan. You control exactly which partnered charity receives your direct contribution.
                </p>
              </div>

              <div className="bg-[#15151A] border border-[#222228] rounded-2xl p-8 hover:border-[#00C896]/50 transition-colors group mt-0 md:mt-8">
                <div className="w-14 h-14 bg-[#00C896]/10 rounded-xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                  <Activity className="w-7 h-7 text-[#00C896]" />
                </div>
                <h3 className="font-syne text-2xl font-bold text-white mb-3">2. Log Your Scores</h3>
                <p className="text-gray-400 leading-relaxed">
                  Log your Stableford scores. Our rolling system ensures only your latest 5 scores are automatically entered into the monthly draw.
                </p>
              </div>

              <div className="bg-[#15151A] border border-[#222228] rounded-2xl p-8 hover:border-[#00C896]/50 transition-colors group mt-0 md:mt-16">
                <div className="w-14 h-14 bg-[#00C896]/10 rounded-xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                  <Gift className="w-7 h-7 text-[#00C896]" />
                </div>
                <h3 className="font-syne text-2xl font-bold text-white mb-3">3. Win the Pool</h3>
                <p className="text-gray-400 leading-relaxed">
                  Match 3, 4, or 5 numbers in our transparent monthly algorithmic draw. Unclaimed Jackpots roll over massively.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PRIZE TIER EXPLAINER */}
        <section className="py-24 px-6 md:px-12 bg-black border-y border-[#222228] relative">
           <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-12 items-center">
             <div className="flex-1">
               <h2 className="font-syne text-4xl font-bold text-white tracking-tight mb-4">Transparent Payouts</h2>
               <p className="text-gray-400 leading-relaxed max-w-sm mb-6">
                 Each month, the aggregated prize pool is split transparently across three winning tiers based on algorithmic matches to your rolling Stableford scores.
               </p>
               <Link href="/how-it-works" className="text-[#00C896] font-bold hover:underline flex items-center gap-2">View Full Draw Rules <ArrowRight className="w-4 h-4" /></Link>
             </div>

             <div className="flex-1 w-full flex flex-col gap-4">
                <div className="bg-[#15151A] border border-[#00C896]/30 rounded-xl p-5 flex justify-between items-center shadow-[0_0_20px_rgba(0,200,150,0.1)]">
                   <div>
                     <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">Jackpot (5 Matches)</div>
                     <div className="text-2xl font-syne font-bold text-[#00C896] mt-1">40% of Pool</div>
                   </div>
                   <div className="text-xs bg-[#00C896]/20 text-[#00C896] px-2 py-1 rounded-full font-bold">Rolls Over!</div>
                </div>
                <div className="bg-[#15151A] border border-[#222228] rounded-xl p-5 flex justify-between items-center">
                   <div>
                     <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">4 Matches</div>
                     <div className="text-xl font-syne font-bold text-white mt-1">35% Shared Split</div>
                   </div>
                </div>
                <div className="bg-[#15151A] border border-[#222228] rounded-xl p-5 flex justify-between items-center">
                   <div>
                     <div className="text-sm text-gray-400 uppercase tracking-widest font-bold">3 Matches</div>
                     <div className="text-xl font-syne font-bold text-white mt-1">25% Shared Split</div>
                   </div>
                </div>
             </div>
           </div>
        </section>

        {/* FEATURED CHARITY */}
        {featuredCharity && (
        <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto">
          <div className="bg-[#15151A] border border-[#222228] rounded-3xl overflow-hidden flex flex-col md:flex-row">
            <div className="md:w-1/2 relative bg-black min-h-[300px]">
              {featuredCharity.image_url && <img src={featuredCharity.image_url} alt={featuredCharity.name} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
              <div className="absolute top-4 left-4 bg-[#00C896]/90 text-[#0A0A0F] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full backdrop-blur-sm">Featured Cause</div>
            </div>
            <div className="md:w-1/2 p-12 lg:p-16 flex flex-col justify-center">
              <h2 className="font-syne text-4xl font-bold text-white tracking-tight mb-4">{featuredCharity.name}</h2>
              <p className="text-gray-400 leading-relaxed mb-8">{featuredCharity.description}</p>
              <Link href={`/charities/${featuredCharity.id}`} className="inline-flex w-fit items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors">
                Support This Cause
              </Link>
            </div>
          </div>
        </section>
        )}

        {charityPreview && charityPreview.length > 0 && (
          <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto">
            <div className="flex items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="font-syne text-4xl font-bold text-white tracking-tight">More Causes You Can Back</h2>
                <p className="text-gray-400 mt-3 max-w-2xl">
                  Choose a mission that matters to you, then direct at least 10% of your membership toward that organisation.
                </p>
              </div>
              <Link href="/charities" className="text-[#00C896] font-bold hover:underline whitespace-nowrap">
                Explore all charities
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {charityPreview.map((charity) => (
                <Link
                  key={charity.id}
                  href={`/charities/${charity.id}`}
                  className="group rounded-2xl border border-[#222228] bg-[#15151A] overflow-hidden hover:border-[#00C896]/50 transition-colors"
                >
                  <div className="h-48 bg-black relative">
                    {charity.image_url && (
                      <img
                        src={charity.image_url}
                        alt={charity.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-syne text-2xl font-bold text-white">{charity.name}</h3>
                    <p className="text-gray-400 mt-3 line-clamp-3">{charity.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      </main>

      <footer className="border-t border-[#222228] py-12 bg-black mt-20">
        <div className="max-w-6xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
           <div>
              <div className="font-syne font-bold text-2xl text-white flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-full bg-[#00C896]"></span>ImpactGolf
              </div>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs">Connecting the game of golf with actionable charitable resources to change lives around the world.</p>
           </div>
           <div>
             <h4 className="text-white font-bold mb-4 font-syne">Platform</h4>
             <ul className="space-y-2 text-sm text-gray-400">
               <li><Link href="/how-it-works" className="hover:text-[#00C896]">How It Works</Link></li>
               <li><Link href="/charities" className="hover:text-[#00C896]">Charity Directory</Link></li>
               <li><Link href="/how-it-works" className="hover:text-[#00C896]">Draw Rules</Link></li>
             </ul>
           </div>
           <div>
             <h4 className="text-white font-bold mb-4 font-syne">Account</h4>
             <ul className="space-y-2 text-sm text-gray-400">
               <li><Link href="/login" className="hover:text-[#00C896]">Sign In</Link></li>
               <li><Link href="/signup" className="hover:text-[#00C896]">Create Account</Link></li>
             </ul>
           </div>
        </div>
        <div className="text-center text-gray-500 text-sm border-t border-[#222228] pt-8 max-w-6xl mx-auto px-6 md:px-12 flex justify-between items-center">
          <p className="font-medium">© {new Date().getFullYear()} ImpactGolf. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
