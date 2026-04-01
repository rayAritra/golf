import { ensureDefaultCharities } from '@/lib/charities/defaults'
import SignupClient from './SignupClient'

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ charity?: string }>
}) {
  const params = await searchParams
  const charities = await ensureDefaultCharities()

  return (
    <SignupClient
      charities={charities}
      initialCharityId={params.charity || ''}
    />
  )
}
