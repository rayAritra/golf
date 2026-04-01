import { createClient } from '@/lib/supabase/server'
import { getMockSession } from '@/lib/mock-auth'
import { mockScores } from '@/lib/mock-dashboard'
import ScoresPageClient from './ScoresClient'

export default async function ScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const mockSession = await getMockSession()

  if (!user && mockSession) {
    return <ScoresPageClient initialScores={mockScores} previewMode />
  }

  const { data: scores } = await supabase
    .from('golf_scores')
    .select('*')
    .eq('user_id', user?.id)
    .order('played_at', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(5)

  return <ScoresPageClient initialScores={scores || []} previewMode={false} />
}
