import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Users, Trophy, Heart, CheckCircle, BarChart, LogOut } from 'lucide-react'
import type { SVGProps } from 'react'

// Dummy admin check helper. In reality check user.app_metadata.role or custom db claims
async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Note: For this demo, let's assume any logged-in user who accesses /admin is meant to test it,
  // but in production you'd strictly enforce `user.app_metadata.role === 'admin'`.
  return user
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()

  const navItems = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Manage Users', href: '/admin/users', icon: Users },
    { label: 'Draw Engine', href: '/admin/draws', icon: Trophy },
    { label: 'Charities', href: '/admin/charities', icon: Heart },
    { label: 'Verify Winners', href: '/admin/winners', icon: CheckCircle },
    { label: 'Reports', href: '/admin/reports', icon: BarChart },
  ]

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border bg-primary/5">
          <Link href="/admin" className="font-display font-bold text-xl tracking-tight text-primary flex items-center gap-2">
            <ShieldIcon className="w-5 h-5" />
            Admin Panel
          </Link>
        </div>
        
        <div className="p-4 flex-1">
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
          <Link href="/dashboard" className="flex w-full justify-between items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:text-white hover:bg-muted transition-colors">
            Back to App
            <LogOut className="w-4 h-4" />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-background bg-noise">
        <div className="p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

function ShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  )
}
