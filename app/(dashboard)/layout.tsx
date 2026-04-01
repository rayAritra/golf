import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Target, Heart, Trophy, CreditCard, LogOut } from 'lucide-react'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && !mockSession) {
    redirect('/login')
  }

  // Get user details
  const { data: profile } = user
    ? await supabase
        .from('users')
        .select('full_name, subscription_status')
        .eq('id', user.id)
        .single()
    : { data: null }

  const displayName = profile?.full_name || mockSession?.name || 'Local Tester'
  const subscriptionStatus = profile?.subscription_status || (mockSession ? 'active' : 'Inactive')

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Scores', href: '/dashboard/scores', icon: Target },
    { label: 'Charity Impact', href: '/dashboard/charity', icon: Heart },
    { label: 'Draws', href: '/dashboard/draws', icon: Trophy },
    { label: 'Winnings & Verification', href: '/dashboard/winnings', icon: CreditCard },
  ]

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/" className="font-display font-bold text-xl tracking-tight text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
              <Heart className="w-4 h-4 fill-current" />
            </span>
            ImpactGolf
          </Link>
        </div>
        
        <div className="p-4 flex-1">
          <div className="mb-6 px-2">
            <p className="text-sm font-medium text-white">{displayName}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${subscriptionStatus === 'active' ? 'bg-primary' : 'bg-destructive'}`} />
              <span className="text-xs text-muted-foreground capitalize">{subscriptionStatus} Plan</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:text-white hover:bg-muted transition-colors"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-border">
          <form action="/auth/signout" method="post">
            <button className="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:text-white hover:bg-muted transition-colors">
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Mobile Header would go here */}
        <div className="p-8 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
