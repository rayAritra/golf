import { createAdminClient } from '@/lib/supabase/server'
import AdminCharitiesClient from './AdminCharitiesClient'

// Set route to force-dynamic since we need fresh values in the admin
export const dynamic = 'force-dynamic'

export default async function AdminCharitiesPage() {
  const supabase = await createAdminClient()
  
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('created_at', { ascending: false })

  return <AdminCharitiesClient initialCharities={charities || []} />
}
