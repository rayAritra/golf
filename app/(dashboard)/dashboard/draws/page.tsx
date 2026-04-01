import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { mockDrawEntries } from '@/lib/mock-dashboard'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Ticket, Coins, CalendarDays, Award } from 'lucide-react'

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && !mockSession) return null

  // Fetch all draws this user was entered in
  const entries = user
    ? (await supabase
        .from('draw_entries')
        .select(`
          *,
          draws (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })).data
    : mockDrawEntries

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl">
      <div>
          <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Draw History</h1>
          <p className="text-gray-400 mt-2 font-sans">
            Your historical participation entries in the monthly platform draws.
        </p>
      </div>

      {mockSession && !user && (
        <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-4 text-sm text-sky-200">
          Draw history is using preview data so you can explore the full dashboard experience.
        </div>
      )}

      {!entries || entries.length === 0 ? (
        <div className="border border-dashed border-[#222228] bg-black/50 rounded-xl p-16 text-center">
          <Ticket className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white font-syne mb-2">No Draws Yet</h3>
          <p className="text-gray-400 max-w-md mx-auto relative z-10">
            You haven&apos;t participated in any monthly draws yet. Ensure your subscription is active and you have scored rounds logged.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {entries.map((entry) => {
            const hasWon = entry.match_count >= 3
            
            return (
              <Card key={entry.id} className={`overflow-hidden transition-all ${hasWon ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(0,200,150,0.1)]' : 'border-[#222228]'}`}>
                <CardContent className="p-0">
                  <div className={`p-6 border-b flex justify-between items-center ${hasWon ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-black/40 border-[#222228]'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasWon ? 'bg-emerald-500/20' : 'bg-[#222228]'}`}>
                        <CalendarDays className={`w-5 h-5 ${hasWon ? 'text-emerald-500' : 'text-gray-500'}`} />
                      </div>
                      <div>
                        <div className="text-white font-bold font-syne uppercase tracking-wider text-xl">
                          {new Date(entry.draws.draw_month).toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">Pool Size: £{(Number(entry.draws.jackpot_amount || 0) + Number(entry.draws.four_match_pool || 0) + Number(entry.draws.three_match_pool || 0)).toFixed(2)}</div>
                      </div>
                    </div>
                    {hasWon ? (
                      <Badge variant="success" className="px-3 py-1 text-sm border-emerald-500/30">
                        {entry.match_count} Matches
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="px-3 py-1 border-gray-700 text-gray-400">
                        {entry.match_count} Match{entry.match_count !== 1 ? 'es' : ''}
                      </Badge>
                    )}
                  </div>

                  <div className="p-6 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Ticket className="w-4 h-4" /> Draw Digits</div>
                      <div className="flex flex-wrap gap-2">
                        {entry.draws.winning_numbers.map((num: number, idx: number) => (
                           <div key={idx} className="w-8 h-8 rounded-full border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-sm font-bold text-emerald-400">
                             {num}
                           </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Award className="w-4 h-4" /> Your Values</div>
                      <div className="flex flex-wrap gap-2">
                        {entry.user_scores.map((num: number, idx: number) => {
                           const isMatch = entry.draws.winning_numbers.includes(num);
                           return (
                             <div key={idx} className={`w-8 h-8 rounded-full border flex items-center justify-center text-sm font-bold ${isMatch ? 'border-emerald-500 bg-emerald-500 text-black' : 'border-[#222228] bg-black text-gray-400'}`}>
                               {num}
                             </div>
                           )
                        })}
                      </div>
                    </div>
                  </div>
                  
                  {hasWon && (
                    <div className="mx-6 mb-6 mt-2 p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Coins className="text-emerald-400 w-5 h-5" />
                        <span className="font-bold text-white tracking-wide">Prize Awarded</span>
                      </div>
                      <span className="text-2xl font-syne font-bold text-emerald-400">£{Number(entry.prize_amount).toFixed(2)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
