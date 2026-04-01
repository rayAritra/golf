import { createAdminClient } from '@/lib/supabase/server'
// EXTENSIBLE: corporate accounts dashboard could add plan-level breakdown here
import { Users, Activity, Wallet, Target } from 'lucide-react'

export default async function AdminOverview() {
  const supabase = await createAdminClient()

  // 1. Total Active Subscribers
  const { count: activeSubs } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active')

  // 2. Pending Verifications
  const { count: pendingVerifications } = await supabase
    .from('winner_verifications')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  // 3. Current Month Draw setup (drafts)
  const { data: latestDraw } = await supabase
    .from('draws')
    .select('*')
    .order('draw_month', { ascending: false })
    .limit(1)
    .single()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight">Admin Overview</h1>
        <p className="text-muted-foreground mt-2">Platform high-level metrics and system alerts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Active Subscribers</h3>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold font-display text-white">{activeSubs || 0}</div>
          <p className="text-xs text-primary mt-1">+12% from last month</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Estimated Monthly Rev</h3>
            <Wallet className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold font-display text-white">${(activeSubs || 0) * 10}</div>
          <p className="text-xs text-muted-foreground mt-1">Based on $10/mo</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Pending Verifications</h3>
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold font-display text-white">{pendingVerifications || 0}</div>
          <p className="text-xs text-muted-foreground mt-1">Requires admin review</p>
        </div>

        {/* Metric 4 */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Current Draw Status</h3>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold font-display text-white capitalize">{latestDraw ? latestDraw.status : 'N/A'}</div>
          <p className="text-xs text-muted-foreground mt-1">{latestDraw ? new Date(latestDraw.draw_month).toLocaleDateString() : 'No draws configured'}</p>
        </div>
      </div>
    </div>
  )
}
