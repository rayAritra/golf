import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Activity, Trophy, CalendarDays, Heart } from 'lucide-react'
import Link from 'next/link'

interface CharitySummary {
  name: string
}

interface DashboardProfile {
  full_name: string
  subscription_status: 'active' | 'inactive' | 'lapsed' | 'cancelled'
  subscription_renewal_date: string | null
  charity_contribution_percentage: number
  charities: CharitySummary | null
}

export default async function DashboardOverview({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && !mockSession) return null

  const params = await searchParams
  const queryResults = user
    ? await Promise.all([
        supabase.from('users').select('*, charities(*)').eq('id', user.id).single(),
        supabase.from('golf_scores').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('draw_entries').select('prize_amount').eq('user_id', user.id),
      ])
    : [
        { data: null },
        { count: 0 },
        { data: [] },
      ] as const

  const [{ data: profile }, { count: scoreCount }, { data: draws }] = queryResults

  const totalWinnings = draws?.reduce((sum, d) => sum + Number(d.prize_amount || 0), 0) || 0
  const drawsEntered = draws?.length || 0
  const typedProfile = profile as DashboardProfile | null
  const status = typedProfile?.subscription_status || (mockSession ? 'active' : 'inactive')
  const isInactive = status === 'inactive' || status === 'lapsed' || status === 'cancelled'
  const upgradePrompt = params.upgrade === 'true'
  const mockBillingEnabled = params.mockBilling === 'true'
  const mockAuthEnabled = params.mockAuth === 'true' || Boolean(mockSession)

  const renewalDate = profile?.subscription_renewal_date
    ? new Date(profile.subscription_renewal_date).toLocaleDateString()
    : mockSession
    ? 'Mock active subscription'
    : 'N/A'

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {mockBillingEnabled && (
        <div className="bg-sky-500/10 border border-sky-500/20 p-4 rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.1)]">
          <h3 className="text-sky-400 font-bold font-syne">Mock Billing Enabled</h3>
          <p className="text-sky-200/80 text-sm mt-1">
            This account was activated without Stripe. Keep `STRIPE_MOCK_MODE=true` for local testing, then swap in real Stripe keys when you are ready.
          </p>
        </div>
      )}

      {mockAuthEnabled && (
        <div className="bg-violet-500/10 border border-violet-500/20 p-4 rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.1)]">
          <h3 className="text-violet-300 font-bold font-syne">Local Mock Auth Enabled</h3>
          <p className="text-violet-200/80 text-sm mt-1">
            You are inside a local dev session because Supabase signup was rate limited. Dashboard data is limited until you connect real auth again.
          </p>
        </div>
      )}

      {upgradePrompt && isInactive && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
          <div>
            <h3 className="text-amber-500 font-bold font-syne">Subscription Inactive</h3>
            <p className="text-amber-500/80 text-sm mt-1">
              Reactivate your plan to enter the monthly draw and support your charity.
            </p>
          </div>
          <Link
            href="/dashboard?upgrade=true#subscription"
            className="bg-amber-500 text-black px-4 py-2 rounded-lg font-semibold whitespace-nowrap text-sm hover:bg-amber-400"
          >
            Reactivate Plan
          </Link>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Overview</h1>
        <p className="text-gray-400 mt-2 font-sans">
          Welcome back, {profile?.full_name || mockSession?.name || 'there'}. Here&apos;s your impact summary.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-400">Status</span>
              <Activity className="w-4 h-4 text-gray-500" />
            </div>
            <Badge
              variant={status === 'active' ? 'success' : status === 'lapsed' ? 'warning' : 'destructive'}
              className="capitalize px-3 py-1"
            >
              {status}
            </Badge>
            <div className="mt-4 text-xs text-gray-500 font-medium">
              Renews {renewalDate}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-400">Scores Logged</span>
              <CalendarDays className="w-4 h-4 text-gray-500" />
            </div>
            <div className="text-3xl font-bold font-syne">
              {scoreCount || 0}<span className="text-gray-500 text-xl">/5</span>
            </div>
            <div className="mt-4 text-xs text-gray-500 font-medium">Rolling 5 system active</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-400">Total Winnings</span>
              <Trophy className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-bold font-syne text-emerald-400">
              £{totalWinnings.toFixed(2)}
            </div>
            <div className="mt-4 text-xs text-gray-500 font-medium">Across {drawsEntered} draws</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-400">Supported Cause</span>
              <Heart className="w-4 h-4 text-gray-500" />
            </div>
            <div className="font-bold text-white truncate max-w-full">
              {typedProfile?.charities?.name || 'None Selected'}
            </div>
            <div className="mt-4 text-xs text-gray-500 font-medium">
              {typedProfile?.charity_contribution_percentage ?? 10}% contribution
            </div>
          </CardContent>
        </Card>
      </div>

      {status === 'active' && scoreCount !== null && scoreCount < 5 && (
        <div className="bg-[#00C896]/10 border border-[#00C896]/20 p-4 rounded-xl">
          <p className="text-[#00C896] text-sm font-medium">
            You have {scoreCount}/5 scores logged.{' '}
            <Link href="/dashboard/scores" className="underline">
              Add {5 - scoreCount} more score{5 - scoreCount !== 1 ? 's' : ''} to qualify for the next draw.
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
