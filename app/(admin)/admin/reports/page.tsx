import { createAdminClient } from '@/lib/supabase/server'
import { Heart, TrendingUp, Trophy, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { PrizePoolChart, CharityContributionsChart } from './ReportsCharts'

interface CharityLookup {
  name: string
}

export default async function ReportsAdmin() {
  const supabase = await createAdminClient()

  const [
    { count: activeCount },
    { count: totalCount },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active'),
    supabase.from('users').select('*', { count: 'exact', head: true }),
  ])

  const { data: latestPool } = await supabase
    .from('prize_pools')
    .select('*, draws(draw_month, status)')
    .order('draw_id', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: publishedDraws } = await supabase
    .from('draws')
    .select('id, draw_month, jackpot_amount, four_match_pool, three_match_pool, jackpot_rolled_over')
    .eq('status', 'published')
    .order('draw_month', { ascending: true })
    .limit(12)

  const { data: drawEntries } = await supabase
    .from('draw_entries')
    .select('draw_id, match_count, prize_amount')

  const entriesByDraw: Record<string, { m3: number; m4: number; m5: number; total: number }> = {}
  drawEntries?.forEach(e => {
    if (!entriesByDraw[e.draw_id]) entriesByDraw[e.draw_id] = { m3: 0, m4: 0, m5: 0, total: 0 }
    if (e.match_count === 5) entriesByDraw[e.draw_id].m5++
    else if (e.match_count === 4) entriesByDraw[e.draw_id].m4++
    else if (e.match_count === 3) entriesByDraw[e.draw_id].m3++
    entriesByDraw[e.draw_id].total++
  })

  const drawChartData = (publishedDraws || []).map(d => ({
    name: new Date(d.draw_month).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
    jackpot: Number(d.jackpot_amount || 0),
    fourMatch: Number(d.four_match_pool || 0),
    threeMatch: Number(d.three_match_pool || 0),
    winners: entriesByDraw[d.id]?.total || 0,
  }))

  const { data: charityData } = await supabase
    .from('users')
    .select('selected_charity_id, charity_contribution_percentage, subscription_plan, charities(name)')
    .eq('subscription_status', 'active')
    .not('selected_charity_id', 'is', null)

  const charityTotals: Record<string, { name: string; monthly: number }> = {}
  charityData?.forEach(u => {
    const fee = u.subscription_plan === 'yearly' ? 99 / 12 : 9.99
    const contribution = fee * ((u.charity_contribution_percentage || 10) / 100)
    const id = u.selected_charity_id as string
    const charity = u.charities as CharityLookup | CharityLookup[] | null
    const name = Array.isArray(charity) ? charity[0]?.name || 'Unknown' : charity?.name || 'Unknown'
    if (!charityTotals[id]) charityTotals[id] = { name, monthly: 0 }
    charityTotals[id].monthly += contribution
  })

  const charityChartData = Object.values(charityTotals)
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, 8)
    .map(c => ({
      name: c.name.length > 18 ? c.name.slice(0, 16) + '…' : c.name,
      amount: parseFloat(c.monthly.toFixed(2)),
    }))

  const totalMonthlyContributions = Object.values(charityTotals).reduce((s, c) => s + c.monthly, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight">Platform Reports</h1>
        <p className="text-gray-400 mt-2">Live data from the ImpactGolf platform.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Active Subscribers</span>
              <Users className="w-4 h-4 text-[#00C896]" />
            </div>
            <div className="text-3xl font-bold font-syne text-white">{activeCount ?? 0}</div>
            <div className="text-xs text-gray-500 mt-1">of {totalCount ?? 0} total</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Current Prize Pool</span>
              <Trophy className="w-4 h-4 text-yellow-500" />
            </div>
            <div className="text-3xl font-bold font-syne text-white">
              £{Number(latestPool?.total_pool || 0).toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Jackpot: £{Number(latestPool?.jackpot_tier || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Monthly Charity £</span>
              <Heart className="w-4 h-4 text-pink-500" />
            </div>
            <div className="text-3xl font-bold font-syne text-white">
              £{totalMonthlyContributions.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Across {Object.keys(charityTotals).length} charities
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Draws Published</span>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-3xl font-bold font-syne text-white">{publishedDraws?.length ?? 0}</div>
            <div className="text-xs text-gray-500 mt-1">All time</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#15151A] border border-[#222228] rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" /> Prize Pool History
          </h3>
          <PrizePoolChart data={drawChartData} />
        </div>

        <div className="bg-[#15151A] border border-[#222228] rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-6 flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500" /> Monthly Charity Contributions
          </h3>
          <CharityContributionsChart data={charityChartData} />
        </div>
      </div>

      {(publishedDraws?.length ?? 0) > 0 && (
        <div className="bg-[#15151A] border border-[#222228] rounded-xl overflow-hidden">
          <div className="p-5 border-b border-[#222228]">
            <h3 className="text-base font-semibold text-white">Draw Statistics</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-black/30 border-b border-[#222228]">
                <tr>
                  <th className="px-5 py-3 text-gray-400 font-medium">Month</th>
                  <th className="px-5 py-3 text-gray-400 font-medium">Jackpot</th>
                  <th className="px-5 py-3 text-gray-400 font-medium">4-Match Pool</th>
                  <th className="px-5 py-3 text-gray-400 font-medium">3-Match Pool</th>
                  <th className="px-5 py-3 text-gray-400 font-medium">Total Winners</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222228]">
                {[...(publishedDraws || [])].reverse().map(d => (
                  <tr key={d.id} className="hover:bg-white/5">
                    <td className="px-5 py-3 text-white font-medium">
                      {new Date(d.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                      {d.jackpot_rolled_over && (
                        <span className="ml-2 text-xs text-yellow-500">↻ Jackpot rolled</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-[#00C896] font-medium">
                      £{Number(d.jackpot_amount || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-gray-300">
                      £{Number(d.four_match_pool || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-gray-300">
                      £{Number(d.three_match_pool || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-white">{entriesByDraw[d.id]?.total ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
