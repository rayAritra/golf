import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { mockCharities, mockProfile } from '@/lib/mock-dashboard'
import CharityClient from './charity-client'

export default async function CharityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && mockSession) {
    return <CharityClient profile={mockProfile} charities={mockCharities} previewMode />
  }

  if (!user) return null

  // Fetch user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch all charities
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('name', { ascending: true })

  return <CharityClient profile={profile} charities={charities || []} previewMode={false} />
}
