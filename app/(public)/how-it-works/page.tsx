"use client"
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Activity, Database, Calculator } from 'lucide-react'

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white font-sans py-32 px-6 md:px-12 selection:bg-[#00C896]/30">
      <div className="max-w-4xl mx-auto space-y-16">
        <div className="text-center">
           <Link href="/" className="text-[#00C896] text-sm uppercase tracking-widest font-bold mb-4 inline-block hover:underline">← Back to Home</Link>
           <h1 className="text-5xl md:text-6xl font-syne font-bold tracking-tighter">Draw Mechanics & Rules</h1>
           <p className="text-gray-400 mt-6 text-lg max-w-2xl mx-auto">
             Transparency is our core principle. Understand exactly how your Stableford scores fuel the platform, benefit charities, and unlock monthly rewards.
           </p>
        </div>

        <section className="space-y-6">
          <h2 className="text-3xl font-syne font-bold border-b border-[#222228] pb-4">The Stableford System</h2>
          <p className="text-gray-400 leading-relaxed text-lg">
            Unlike standard stroke play, the Stableford scoring system awards points based on your performance at each hole relative to par. 
            Because your scores are converted into a stable point value (e.g., 36 pts), it automatically normalizes handicap differences, making it the perfect uniform metric for our draw algorithm to match against.
          </p>
        </section>

        <section className="space-y-8">
          <h2 className="text-3xl font-syne font-bold border-b border-[#222228] pb-4">The Draw Timeline</h2>
          
          <div className="grid gap-6">
             <div className="flex gap-6">
               <div className="w-12 h-12 rounded-xl bg-[#15151A] border border-[#222228] flex items-center justify-center shrink-0">
                 <Activity className="w-5 h-5 text-[#00C896]" />
               </div>
               <div>
                 <h3 className="text-xl font-bold text-white mb-2">1. The Rolling Five</h3>
                 <p className="text-gray-400">Throughout the month, you log your golf scores. Our system strictly holds your 5 most recent scores. When a 6th is added, the oldest drops off. This ensures only your active play enters the draw.</p>
               </div>
             </div>
             
             <div className="flex gap-6">
               <div className="w-12 h-12 rounded-xl bg-[#15151A] border border-[#222228] flex items-center justify-center shrink-0">
                 <Calculator className="w-5 h-5 text-[#00C896]" />
               </div>
               <div>
                 <h3 className="text-xl font-bold text-white mb-2">2. The Algorithmic Snapshot</h3>
                 <p className="text-gray-400">At 12:00 AM UTC on the 1st of every month, a snapshot of every subscriber&apos;s 5 scores is taken. Our draw engine runs an algorithmic selection yielding 5 winning numbers.</p>
               </div>
             </div>

             <div className="flex gap-6">
               <div className="w-12 h-12 rounded-xl bg-[#15151A] border border-[#222228] flex items-center justify-center shrink-0">
                 <Database className="w-5 h-5 text-[#00C896]" />
               </div>
               <div>
                 <h3 className="text-xl font-bold text-white mb-2">3. Automatic Matching</h3>
                 <p className="text-gray-400">Your snapshot values are cross-referenced with the 5 winning digits. If your array intersects by 3, 4, or 5 values, you qualify for a slice of the tier&apos;s pooled prize.</p>
               </div>
             </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-3xl font-syne font-bold border-b border-[#222228] pb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
             <Card>
               <CardContent className="p-6">
                 <h4 className="font-bold text-lg text-white mb-2">Do I need to verify my scores?</h4>
                 <p className="text-gray-400">We operate on an honor system for logging. However, if your numbers match and you win a cash prize, you MUST upload a picture of a verified scorecard representing those exact rounds before payout is authorized.</p>
               </CardContent>
             </Card>
             <Card>
               <CardContent className="p-6">
                 <h4 className="font-bold text-lg text-white mb-2">What happens to the 5-match Jackpot if nobody wins?</h4>
                 <p className="text-gray-400">If no subscriber holds an exact 5-number match array, the 40% jackpot pool rolls over directly into the following month&apos;s jackpot.</p>
               </CardContent>
             </Card>
             <Card>
               <CardContent className="p-6">
                 <h4 className="font-bold text-lg text-white mb-2">How much goes to Charity?</h4>
                 <p className="text-gray-400">A strict minimum of 10% of your subscription goes straight to your selected cause. You can increase this manually in your dashboard settings at any time up to 100%.</p>
               </CardContent>
             </Card>
          </div>
        </section>

        <div className="bg-[#15151A] border border-[#00C896]/30 p-12 text-center rounded-3xl relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-t from-[#00C896]/10 to-transparent"></div>
           <h2 className="text-3xl font-syne font-bold text-white relative z-10 mb-6">Ready to Make an Impact?</h2>
           <Link href="/signup" className="relative z-10 inline-block px-8 py-4 bg-[#00C896] text-[#0A0A0F] font-bold rounded-full hover:scale-105 transition-transform">
             Create Your Account Now
           </Link>
        </div>
      </div>
    </div>
  )
}
