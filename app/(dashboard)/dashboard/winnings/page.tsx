import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { mockWinnings } from '@/lib/mock-dashboard'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Trophy, CheckCircle, Clock, XCircle, FileImage, ShieldAlert } from 'lucide-react'
import UploadProofClient from './UploadProof'

export default async function WinningsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && !mockSession) return null

  // Fetch all winning draws (matches >= 3)
  const winnings = user
    ? (await supabase
        .from('draw_entries')
        .select(`
          *,
          draws (draw_month),
          winner_verifications (*)
        `)
        .eq('user_id', user.id)
        .gte('match_count', 3)
        .order('created_at', { ascending: false })).data
    : mockWinnings

  const totalWinnings = winnings?.reduce((sum, w) => sum + Number(w.prize_amount), 0) || 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl">
      <div>
        <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Your Winnings</h1>
        <p className="text-gray-400 mt-2 font-sans">
          Track your prizes, verify winning scorecards, and monitor payout statuses.
        </p>
      </div>

      {mockSession && !user && (
        <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-4 text-sm text-sky-200">
          Winnings and verification are using preview data. Upload actions are simulated locally.
        </div>
      )}

      <Card className="border-emerald-500/30 overflow-hidden relative shadow-[0_0_40px_rgba(0,200,150,0.1)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] pointer-events-none rounded-full"></div>
        <CardContent className="p-8 flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-emerald-500 uppercase tracking-widest flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4" /> Lifetime Winnings
            </div>
            <div className="text-5xl font-syne font-bold text-white">${totalWinnings.toFixed(2)}</div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-syne font-bold text-xl text-white">Prize History</h3>

        {!winnings || winnings.length === 0 ? (
           <div className="border border-dashed border-[#222228] bg-[#15151A]/50 rounded-xl p-12 text-center">
             <Trophy className="w-12 h-12 text-gray-700 mx-auto mb-4" />
             <p className="text-gray-400 font-medium">No winnings recorded yet.</p>
           </div>
        ) : (
          <div className="space-y-4">
            {winnings.map(win => {
              const verification = win.winner_verifications?.[0]
              
              return (
                <Card key={win.id} className="border-[#222228] overflow-hidden">
                  <div className="p-6 bg-[#15151A] flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[#222228]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                        <div className="text-white font-bold font-syne text-lg">
                          {new Date(win.draws.draw_month).toLocaleString('default', { month: 'long', year: 'numeric' })} Draw
                        </div>
                        <div className="text-sm text-gray-400">{win.match_count} Number Match</div>
                      </div>
                    </div>

                    <div className="text-right">
                       <div className="text-2xl font-syne font-bold text-emerald-400 mb-1">
                         ${Number(win.prize_amount).toFixed(2)}
                       </div>
                       <Badge variant={verification?.payout_status === 'paid' ? 'success' : 'warning'} className="capitalize">
                         {verification?.payout_status || 'pending'}
                       </Badge>
                    </div>
                  </div>

                  <div className="p-6 bg-black">
                    {!verification ? (
                      <div className="border border-amber-500/20 bg-amber-500/5 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="flex items-center gap-2 text-amber-500 font-bold mb-1"><ShieldAlert className="w-4 h-4"/> Verification Required</h4>
                          <p className="text-xs text-amber-500/70">To claim your prize, please upload a clear photo or screenshot of the physical/digital scorecard matching your entered scores for this draw month.</p>
                        </div>
                        <UploadProofClient drawEntryId={win.id} previewMode={Boolean(mockSession && !user)} />
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 px-2 py-1">
                         <div className="flex items-center gap-2 text-sm font-medium">
                           {verification.status === 'pending' && <span className="flex items-center gap-2 text-amber-500"><Clock className="w-4 h-4"/> Under Review</span>}
                           {verification.status === 'approved' && <span className="flex items-center gap-2 text-emerald-500"><CheckCircle className="w-4 h-4"/> Evidence Approved</span>}
                           {verification.status === 'rejected' && <span className="flex items-center gap-2 text-red-500"><XCircle className="w-4 h-4"/> Evidence Rejected</span>}
                         </div>
                         <div className="w-px h-6 bg-[#222228]"></div>
                         <a href={verification.proof_screenshot_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                            <FileImage className="w-4 h-4" /> View Submitted Proof
                         </a>
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
