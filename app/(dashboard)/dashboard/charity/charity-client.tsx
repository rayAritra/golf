"use client"
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Heart, CheckCircle2, ChevronRight } from 'lucide-react'

interface Profile {
  selected_charity_id: string | null
  charity_contribution_percentage: number
}

interface Charity {
  id: string
  name: string
  description: string
  image_url: string | null
}

export default function CharityClient({ 
  profile, 
  charities,
  previewMode = false,
}: { 
  profile: Profile | null
  charities: Charity[]
  previewMode?: boolean
}) {
  const [selectedCharity, setSelectedCharity] = useState(profile?.selected_charity_id)
  const [contribution, setContribution] = useState(profile?.charity_contribution_percentage || 10)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')

  const handleSave = async () => {
    if (previewMode) {
      setToast('Preview updated locally.')
      setTimeout(() => setToast(''), 3000)
      setIsModalOpen(false)
      return
    }

    setLoading(true)
    const res = await fetch('/api/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        selected_charity_id: selectedCharity,
        charity_contribution_percentage: contribution
      })
    })

    if (res.ok) {
      setToast('Charity preferences updated successfully!')
      setTimeout(() => setToast(''), 3000)
    }
    setLoading(false)
    setIsModalOpen(false)
  }

  const activeCharity = charities.find(c => c.id === selectedCharity)

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl relative">
      {toast && (
        <div className="fixed top-4 right-4 bg-emerald-500 text-black px-6 py-3 rounded-lg font-bold shadow-lg z-50 flex items-center gap-2 slide-in-from-right animate-in">
          <CheckCircle2 className="w-5 h-5" />
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Your Cause</h1>
        <p className="text-gray-400 mt-2 font-sans">
          Manage your charitable impact. Choose where your contributions go and adjust your donation percentage.
        </p>
      </div>

      {previewMode && (
        <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-4 text-sm text-sky-200">
          Charity settings are running in preview mode. Changes here update the demo state only.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-[#00C896]/30 overflow-hidden relative shadow-[0_0_40px_rgba(0,200,150,0.05)]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00C896]/10 blur-[60px] pointer-events-none rounded-full"></div>
          <CardContent className="p-8 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Heart className="w-5 h-5 text-emerald-500" />
                <h3 className="font-syne font-bold text-lg text-white">Currently Supporting</h3>
              </div>
              
              {activeCharity ? (
                <div className="space-y-4">
                  {activeCharity.image_url ? (
                     <div className="w-24 h-24 rounded-2xl bg-black border border-[#222228] overflow-hidden">
                       <img src={activeCharity.image_url} alt={activeCharity.name} className="w-full h-full object-cover" />
                     </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[#00C896]/10 flex items-center justify-center">
                       <Heart className="w-8 h-8 text-[#00C896]" />
                    </div>
                  )}
                  <h2 className="text-2xl font-bold font-syne text-white">{activeCharity.name}</h2>
                  <p className="text-gray-400 text-sm leading-relaxed">{activeCharity.description}</p>
                </div>
              ) : (
                <p className="text-gray-500 italic">No charity selected.</p>
              )}
            </div>

            <Button onClick={() => setIsModalOpen(true)} variant="secondary" className="w-full mt-8 group flex justify-between items-center">
              <span>Change Organization</span>
              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-8">
            <h3 className="font-syne font-bold text-lg text-white mb-6">Contribution Slider</h3>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed">
              Every subscriber contributes a minimum of 10% directly to their chosen charity. 
              You can increase this percentage manually below. 
              The remaining pool is split between platform operations and the monthly draw prize pool.
            </p>

            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="text-4xl font-syne font-bold text-[#00C896]">{contribution}%</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">Donation</div>
              </div>
              
              <input 
                type="range"
                min={10}
                max={100}
                step={5}
                value={contribution}
                onChange={e => setContribution(Number(e.target.value))}
                className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[#00C896]"
                style={{
                  background: `linear-gradient(to right, #00C896 0%, #00C896 ${(contribution - 10) / 0.9}%, #222228 ${(contribution - 10) / 0.9}%, #222228 100%)`
                }}
              />
              <div className="flex justify-between text-xs text-gray-500 font-medium">
                <span>10% (Min)</span>
                <span>100% (Max)</span>
              </div>

              <div className="bg-black/50 border border-[#222228] rounded-xl p-4 text-xs text-gray-400 mt-4">
                At {contribution}%, £{(9.99 * (contribution/100)).toFixed(2)} of a £9.99 monthly plan goes directly to {activeCharity?.name || 'the charity'}.
              </div>

              <Button onClick={handleSave} disabled={loading} className="w-full outline-none">
                {loading ? 'Saving...' : 'Save Preferences'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charity Selector Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#15151A] border border-[#222228] rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col shadow-2xl slide-in-from-bottom-8">
            <div className="p-6 border-b border-[#222228] flex justify-between items-center">
              <h2 className="text-xl font-bold font-syne text-white">Select a Charity</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white">✕</button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {charities.map(c => (
                <div 
                  key={c.id} 
                  onClick={() => setSelectedCharity(c.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col items-center text-center ${selectedCharity === c.id ? 'border-emerald-500 bg-emerald-500/10' : 'border-[#222228] bg-black hover:border-gray-500'}`}
                >
                   <div className="w-16 h-16 rounded-xl bg-gray-900 overflow-hidden mb-3 border border-gray-800">
                     {c.image_url ? <img src={c.image_url} alt={c.name} className="w-full h-full object-cover"/> : <Heart className="w-6 h-6 m-5 text-gray-600"/>}
                   </div>
                   <h3 className="font-syne font-bold text-white mb-1 leading-tight">{c.name}</h3>
                   <p className="text-xs text-gray-400 line-clamp-2">{c.description}</p>
                   {selectedCharity === c.id && <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-3" />}
                </div>
              ))}
            </div>
            <div className="p-6 border-t border-[#222228] flex justify-end gap-4 bg-black/50">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Confirm Selection'}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
