import { ensureDefaultCharities } from '@/lib/charities/defaults'
import Link from 'next/link'
import CharitiesClient from './CharitiesClient'

export default async function CharitiesPage() {
  const charities = await ensureDefaultCharities()

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white font-sans pt-32 pb-24 px-6 md:px-12 selection:bg-[#00C896]/30">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center">
           <Link href="/" className="text-[#00C896] text-sm uppercase tracking-widest font-bold mb-4 inline-block hover:underline">← Back to Home</Link>
           <h1 className="text-5xl md:text-6xl font-syne font-bold tracking-tighter">Supported Causes</h1>
           <p className="text-gray-400 mt-6 text-lg max-w-2xl mx-auto">
             Explore our vetted charitable partners globally. 100% of your chosen contribution percentage goes directly to funding their mission.
           </p>
        </div>

        <CharitiesClient initialCharities={charities} />
      </div>
    </div>
  )
}
