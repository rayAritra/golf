import { createAdminClient } from '@/lib/supabase/server'
import AdminUsersClient from './AdminUsersClient'

export default async function AdminUsersPage() {
  const supabase = await createAdminClient()
  
  // Need to pull users, their charities, and score counts. 
  // In Supabase, auth users mapped to public.users
  const { data: users } = await supabase
    .from('users')
    .select(`
      *,
      charities(name),
      golf_scores(count)
    `)
    .order('created_at', { ascending: false })

  return <AdminUsersClient initialUsers={users || []} />
}
