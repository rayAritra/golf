"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import Link from 'next/link'
import { createCheckoutSession } from './actions'
import { Heart, Activity, CheckCircle2 } from 'lucide-react'

interface Charity {
  id: string
  name: string
  description: string
  image_url: string | null
}

function getReadableSignupError(error: string) {
  const normalized = error.toLowerCase()

  if (normalized.includes('email rate limit exceeded')) {
    return 'Signup is temporarily blocked by your Supabase email limit. If this account already exists, use Log in. If it is a new account, disable email confirmation in Supabase Auth for local testing and try again.'
  }

  return error
}

export default function SignupClient({
  charities,
  initialCharityId = '',
}: {
  charities: Charity[]
  initialCharityId?: string
}) {
  const isMockBilling = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY === 'your_stripe_publishable_key'
  const [step, setStep] = useState(initialCharityId ? 2 : 1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [charityId, setCharityId] = useState(initialCharityId)
  const [plan, setPlan] = useState<'monthly' | 'yearly' | null>(null)

  const goNext = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (step === 1 && (!name || !email || !password)) return setError('Fill all fields')
    if (step === 2 && !charityId) return setError('Select a charity')
    setStep((currentStep) => currentStep + 1)
  }

  const handleSubmit = async () => {
    if (!plan) return setError('Please select a plan')
    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('email', email)
    formData.append('name', name)
    formData.append('password', password)
    formData.append('charityId', charityId)
    formData.append('plan', plan)

    try {
      const res = await createCheckoutSession(formData)
      if (res?.error) {
        setError(getReadableSignupError(res.error))
        setLoading(false)
      }
    } catch (e: unknown) {
      if (!(e instanceof Error) || e.message !== 'NEXT_REDIRECT') {
        setError('Something went wrong. Please try again.')
        setLoading(false)
      } else {
        throw e
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4 selection:bg-[#00C896]/30">
      <div className="w-full max-w-xl bg-[#15151A]/80 backdrop-blur-md border border-[#222228] rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00C896]/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="mb-8">
          <Link href="/" className="inline-flex w-10 h-10 items-center justify-center rounded-full border border-[#222228] bg-black hover:border-emerald-500 transition-colors mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </Link>
          <div className="flex gap-2 mb-6">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-[#00C896]' : 'bg-[#222228]'}`}></div>
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-[#00C896]' : 'bg-[#222228]'}`}></div>
            <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-[#00C896]' : 'bg-[#222228]'}`}></div>
          </div>
          <h1 className="text-3xl font-syne font-bold text-white tracking-tight">
            {step === 1 && 'Create Your Account'}
            {step === 2 && 'Choose Your Cause'}
            {step === 3 && 'Select Your Plan'}
          </h1>
          <p className="text-gray-400 mt-2 text-sm font-sans">
            {step === 1 && 'Start turning your golf scores into real-world impact.'}
            {step === 2 && 'Select the charity that will directly receive your contributions.'}
            {step === 3 && "You're one step away from joining the draw and changing lives."}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl text-red-500 bg-red-500/10 border border-red-500/20 text-sm font-medium">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={goNext} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-300">Full Name</label>
              <Input type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-300">Email Address</label>
              <Input type="email" placeholder="john@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-300">Password</label>
              <Input type="password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} />
            </div>
            <Button type="submit" className="w-full mt-6">Continue</Button>
            <p className="mt-6 text-center text-sm text-gray-400">
              Already have an account? <Link href="/login" className="text-[#00C896] hover:underline font-medium">Log in</Link>
            </p>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={goNext} className="space-y-6">
            <div className="h-72 overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-gray-800">
              {charities.length === 0 && (
                <p className="text-gray-500 text-center py-10">No charities available right now.</p>
              )}
              {charities.map((charity) => (
                <div
                  key={charity.id}
                  onClick={() => setCharityId(charity.id)}
                  className={`p-4 rounded-xl border flex gap-4 cursor-pointer transition-all ${charityId === charity.id ? 'border-[#00C896] bg-[#00C896]/10' : 'border-[#222228] bg-black hover:border-gray-600'}`}
                >
                  <div className="w-12 h-12 bg-gray-800 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {charity.image_url ? <img src={charity.image_url} alt="Logo" className="w-full h-full object-cover" /> : <Heart className="w-5 h-5 text-gray-500" />}
                  </div>
                  <div>
                    <h3 className="font-syne font-bold text-white text-base flex items-center gap-2">
                      {charity.name}
                      {charityId === charity.id && <CheckCircle2 className="w-4 h-4 text-[#00C896]" />}
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 line-clamp-2">{charity.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <Button type="button" variant="secondary" className="flex-1" onClick={() => setStep(1)}>Back</Button>
              <Button type="submit" className="flex-1">Continue</Button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div onClick={() => setPlan('monthly')} className={`relative p-6 rounded-2xl border cursor-pointer transition-all ${plan === 'monthly' ? 'border-[#00C896] bg-[#00C896]/10' : 'border-[#222228] hover:border-gray-600 bg-black'}`}>
                <h4 className="text-lg font-bold text-white font-syne mb-2">Monthly</h4>
                <div className="text-3xl font-bold text-white">£9.99<span className="text-sm font-normal text-gray-500">/mo</span></div>
                <p className="text-xs text-gray-400 mt-3 font-medium">Billed monthly. Cancel anytime.</p>
              </div>

              <div onClick={() => setPlan('yearly')} className={`relative p-6 rounded-2xl border cursor-pointer transition-all ${plan === 'yearly' ? 'border-[#00C896] bg-[#00C896]/10' : 'border-[#222228] hover:border-gray-600 bg-black'}`}>
                <div className="absolute -top-3 right-4 bg-emerald-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Save 17%</div>
                <h4 className="text-lg font-bold text-white font-syne mb-2">Yearly</h4>
                <div className="text-3xl font-bold text-[white]">£99<span className="text-sm font-normal text-gray-400">/yr</span></div>
                <p className="text-xs text-gray-400 mt-3 font-medium">Billed annually. Best value.</p>
              </div>
            </div>

            <div className="bg-black/50 border border-[#222228] rounded-xl p-4 flex items-start gap-3">
              <Activity className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-xs text-gray-400 leading-relaxed">
                {isMockBilling
                  ? 'Payments are mocked in local development. Continuing will activate a test subscription flow without charging a real card.'
                  : 'You will be redirected to Stripe to securely complete your payment. By continuing, you agree to our Terms of Service and acknowledge that a minimum of 10% of your subscription goes directly to your selected charity.'}
              </p>
            </div>

            <div className="flex gap-4">
              <Button type="button" variant="secondary" className="flex-1" onClick={() => setStep(2)}>Back</Button>
              <Button type="button" className="flex-1" disabled={loading} onClick={handleSubmit}>
                {loading ? 'Processing...' : 'Checkout securely'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
