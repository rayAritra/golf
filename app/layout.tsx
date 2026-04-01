import type { Metadata } from 'next'
import { DM_Sans, Syne } from 'next/font/google'
import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500'],
  display: 'swap',
})

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Golf Charity Subscription Platform',
  description: 'Make a charitable impact, enter your golf scores, and win prizes.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${syne.variable} dark`}>
      <body className="min-h-screen bg-[#0A0A0F] font-sans antialiased text-white selection:bg-[#00C896]/30">
        {/* We would wrap with SupabaseAuthProvider here if client-side session context is needed globally, 
             but we are using SSR mostly. Let's provide a generic wrapper here if they want it later. */}
        {children}
      </body>
    </html>
  )
}
