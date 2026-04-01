"use client"

import { useState, useEffect, useCallback } from 'react'
import { BadgeCheck, XCircle, DollarSign, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

interface Verification {
  id: string
  status: 'pending' | 'approved' | 'rejected'
  payout_status: 'pending' | 'paid'
  proof_screenshot_url?: string
  admin_notes?: string
  submitted_at: string
  users: { full_name: string; email: string }
  draw_entries: {
    prize_amount: number
    match_count: number
    draws: { draw_month: string }
  }
}

const statusVariant = (s: string) =>
  s === 'approved' ? 'success' : s === 'rejected' ? 'destructive' : 'warning'

export default function WinnersAdmin() {
  const [verifications, setVerifications] = useState<Verification[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  const fetchVerifications = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/winners/verify')
      const json = await res.json()
      if (json.data) setVerifications(json.data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchVerifications() }, [fetchVerifications])

  const updateVerification = async (
    id: string,
    updates: { status?: 'approved' | 'rejected'; payout_status?: 'paid'; admin_notes?: string }
  ) => {
    setActionLoading(id)
    setError('')
    try {
      const res = await fetch(`/api/admin/winners/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (!res.ok) return setError(json.error || 'Action failed')
      await fetchVerifications()
    } finally {
      setActionLoading(null)
    }
  }

  const handleApprove = (id: string) => updateVerification(id, { status: 'approved' })
  const handleReject = (id: string) => {
    const notes = prompt('Optional rejection reason:') ?? undefined
    updateVerification(id, { status: 'rejected', admin_notes: notes })
  }
  const handleMarkPaid = (id: string) => updateVerification(id, { payout_status: 'paid' })

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Winner Verifications</h1>
          <p className="text-gray-400 mt-2">Review uploaded scorecards and approve prize payouts.</p>
        </div>
        <button
          onClick={fetchVerifications}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white border border-[#222228] px-3 py-2 rounded-lg hover:border-gray-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      <div className="bg-[#15151A] border border-[#222228] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#222228]">
          <h2 className="text-base font-semibold text-white">All Verifications</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading...</div>
        ) : verifications.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No winner verifications yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/30 border-b border-[#222228]">
                <tr>
                  <th className="px-5 py-4 font-medium text-gray-400">User</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Draw / Match</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Prize</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Proof</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Status</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Payout</th>
                  <th className="px-5 py-4 font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222228]">
                {verifications.map(v => {
                  const isLoading = actionLoading === v.id
                  const user = v.users
                  const entry = v.draw_entries

                  return (
                    <tr key={v.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-5 py-4">
                        <div className="text-white font-medium">{user?.full_name}</div>
                        <div className="text-gray-500 text-xs">{user?.email}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-white">
                          {entry?.draws?.draw_month
                            ? new Date(entry.draws.draw_month).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
                            : '—'}
                        </div>
                        <div className="text-[#00C896] text-xs font-medium">{entry?.match_count} matches</div>
                      </td>
                      <td className="px-5 py-4 text-white font-bold">
                        £{Number(entry?.prize_amount || 0).toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        {v.proof_screenshot_url ? (
                          <a
                            href={v.proof_screenshot_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-400 hover:underline text-xs"
                          >
                            View Proof
                          </a>
                        ) : (
                          <span className="text-gray-500 italic text-xs">Not uploaded</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={statusVariant(v.status)} className="capitalize text-xs">
                          {v.status}
                        </Badge>
                        {v.admin_notes && (
                          <p className="text-gray-500 text-xs mt-1 max-w-[120px] truncate" title={v.admin_notes}>
                            {v.admin_notes}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={v.payout_status === 'paid' ? 'success' : 'default'}
                          className="capitalize text-xs"
                        >
                          {v.payout_status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1.5 flex-wrap">
                          {v.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(v.id)}
                                disabled={isLoading}
                                className="flex items-center gap-1 bg-[#00C896]/20 text-[#00C896] px-3 py-1 rounded-md hover:bg-[#00C896]/30 text-xs font-semibold disabled:opacity-50 transition-colors"
                              >
                                <BadgeCheck className="w-3 h-3" /> Approve
                              </button>
                              <button
                                onClick={() => handleReject(v.id)}
                                disabled={isLoading}
                                className="flex items-center gap-1 bg-red-500/20 text-red-400 px-3 py-1 rounded-md hover:bg-red-500/30 text-xs font-semibold disabled:opacity-50 transition-colors"
                              >
                                <XCircle className="w-3 h-3" /> Reject
                              </button>
                            </>
                          )}
                          {v.status === 'approved' && v.payout_status === 'pending' && (
                            <button
                              onClick={() => handleMarkPaid(v.id)}
                              disabled={isLoading}
                              className="flex items-center gap-1 bg-blue-500/20 text-blue-400 px-3 py-1 rounded-md hover:bg-blue-500/30 text-xs font-semibold disabled:opacity-50 transition-colors"
                            >
                              <DollarSign className="w-3 h-3" /> Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
