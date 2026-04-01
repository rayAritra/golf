"use client"

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { Play, UploadCloud, Plus, X, ChevronDown, ChevronUp, Trophy, Users } from 'lucide-react'

interface Draw {
  id: string
  draw_month: string
  draw_type: 'random' | 'algorithmic'
  weight_direction?: 'most_frequent' | 'least_frequent'
  status: 'draft' | 'simulated' | 'published'
  winning_numbers?: number[]
  jackpot_amount?: number
  four_match_pool?: number
  three_match_pool?: number
  jackpot_rolled_over: boolean
  created_at: string
}

interface SimulationResult {
  winningNumbers: number[]
  pools: { jackpotTier: number; fourMatchTier: number; threeMatchTier: number; totalPool: number }
  activeSubscriberCount: number
  matchStats: { m5: number; m4: number; m3: number }
  jackpotRolledOver: boolean
}

const statusVariant = (s: string) =>
  s === 'published' ? 'success' : s === 'simulated' ? 'warning' : 'default'

export default function DrawsManagement() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [simulatingId, setSimulatingId] = useState<string | null>(null)
  const [publishingId, setPublishingId] = useState<string | null>(null)
  const [simulationResults, setSimulationResults] = useState<Record<string, SimulationResult>>({})
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Create form state
  const [drawMonth, setDrawMonth] = useState('')
  const [drawType, setDrawType] = useState<'random' | 'algorithmic'>('random')
  const [weightDirection, setWeightDirection] = useState<'most_frequent' | 'least_frequent'>('most_frequent')

  const fetchDraws = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/draws')
      const json = await res.json()
      if (json.data) setDraws(json.data)
      else setError(json.error || 'Failed to load draws')
    } catch {
      setError('Failed to load draws')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDraws() }, [fetchDraws])

  const handleCreate = async () => {
    if (!drawMonth) return setError('Select a draw month')
    setCreating(true)
    setError('')
    try {
      const body: Record<string, string> = {
        draw_month: drawMonth,
        draw_type: drawType,
      }
      if (drawType === 'algorithmic') body.weight_direction = weightDirection

      const res = await fetch('/api/admin/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) return setError(json.error || 'Failed to create draw')
      setShowCreate(false)
      setDrawMonth('')
      setDrawType('random')
      await fetchDraws()
    } finally {
      setCreating(false)
    }
  }

  const handleSimulate = async (drawId: string) => {
    setSimulatingId(drawId)
    setError('')
    try {
      const res = await fetch('/api/admin/draws/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId }),
      })
      const json = await res.json()
      if (!res.ok) return setError(json.error || 'Simulation failed')
      setSimulationResults(prev => ({ ...prev, [drawId]: json.data }))
      setExpandedId(drawId)
    } finally {
      setSimulatingId(null)
    }
  }

  const handlePublish = async (drawId: string) => {
    if (!confirm('Publish this draw? This will write results to the database and cannot be undone.')) return
    setPublishingId(drawId)
    setError('')
    try {
      const res = await fetch('/api/admin/draws/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId }),
      })
      const json = await res.json()
      if (!res.ok) return setError(json.error || 'Publish failed')
      setSimulationResults(prev => ({ ...prev, [drawId]: json.data }))
      setExpandedId(drawId)
      await fetchDraws()
    } finally {
      setPublishingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Draw Management</h1>
          <p className="text-gray-400 mt-2">Execute random or algorithmic draws, preview results, then publish.</p>
        </div>
        <Button onClick={() => { setShowCreate(v => !v); setError('') }} variant={showCreate ? 'secondary' : 'primary'}>
          {showCreate ? <><X className="w-4 h-4 mr-2" /> Cancel</> : <><Plus className="w-4 h-4 mr-2" /> New Draw</>}
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      {/* Create Draw Form */}
      {showCreate && (
        <Card className="border-[#00C896]/30">
          <CardContent className="p-6 space-y-5">
            <h2 className="text-lg font-syne font-bold text-white">Create New Draft Draw</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Draw Month</label>
                <Input
                  type="month"
                  value={drawMonth}
                  onChange={e => setDrawMonth(e.target.value + '-01')}
                  className="bg-black"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">Draw Type</label>
                <select
                  value={drawType}
                  onChange={e => setDrawType(e.target.value as 'random' | 'algorithmic')}
                  className="w-full h-11 px-3 rounded-lg border border-[#222228] bg-black text-white text-sm focus:outline-none focus:border-[#00C896]"
                >
                  <option value="random">Random</option>
                  <option value="algorithmic">Algorithmic</option>
                </select>
              </div>
              {drawType === 'algorithmic' && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-300">Weighting</label>
                  <select
                    value={weightDirection}
                    onChange={e => setWeightDirection(e.target.value as 'most_frequent' | 'least_frequent')}
                    className="w-full h-11 px-3 rounded-lg border border-[#222228] bg-black text-white text-sm focus:outline-none focus:border-[#00C896]"
                  >
                    <option value="most_frequent">Bias: Most Frequent Scores</option>
                    <option value="least_frequent">Bias: Least Frequent Scores</option>
                  </select>
                </div>
              )}
            </div>
            <Button onClick={handleCreate} disabled={creating} className="px-8">
              {creating ? 'Creating...' : 'Create Draft Draw'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Draws List */}
      <div className="bg-[#15151A] border border-[#222228] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#222228] flex justify-between items-center">
          <h2 className="text-base font-semibold text-white">All Draws</h2>
          <span className="text-xs text-gray-500">{draws.length} total</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading draws...</div>
        ) : draws.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No draws yet. Create the first one above.
            <br />
            {/* EXTENSIBLE: campaign module could trigger draws automatically here */}
          </div>
        ) : (
          <div className="divide-y divide-[#222228]">
            {draws.map(draw => {
              const result = simulationResults[draw.id]
              const isExpanded = expandedId === draw.id

              return (
                <div key={draw.id}>
                  <div className="px-5 py-4 flex flex-wrap items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-syne font-bold text-white">
                          {new Date(draw.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                        </span>
                        <Badge variant={statusVariant(draw.status)} className="capitalize text-xs">
                          {draw.status}
                        </Badge>
                        <span className="text-xs text-gray-500 capitalize">
                          {draw.draw_type}
                          {draw.weight_direction && ` (${draw.weight_direction.replace('_', ' ')})`}
                        </span>
                      </div>
                      {draw.winning_numbers && (
                        <div className="flex gap-2 mt-2">
                          {draw.winning_numbers.map(n => (
                            <span
                              key={n}
                              className="w-7 h-7 rounded-full bg-[#00C896]/20 border border-[#00C896]/40 text-[#00C896] text-xs font-bold flex items-center justify-center"
                            >
                              {n}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {(result || draw.status !== 'draft') && (
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : draw.id)}
                          className="text-gray-400 hover:text-white p-1"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      )}

                      {draw.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleSimulate(draw.id)}
                          disabled={simulatingId === draw.id}
                        >
                          <Play className="w-3 h-3 mr-1.5" />
                          {simulatingId === draw.id ? 'Running...' : 'Simulate'}
                        </Button>
                      )}

                      {(draw.status === 'draft' || draw.status === 'simulated') && result && (
                        <Button
                          size="sm"
                          onClick={() => handlePublish(draw.id)}
                          disabled={publishingId === draw.id}
                        >
                          <UploadCloud className="w-3 h-3 mr-1.5" />
                          {publishingId === draw.id ? 'Publishing...' : 'Publish'}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Simulation / Results Panel */}
                  {isExpanded && result && (
                    <div className="px-5 pb-5 bg-black/30 border-t border-[#222228]">
                      <div className="pt-4 space-y-4">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs font-bold uppercase tracking-widest text-[#00C896]">
                            {draw.status === 'published' ? 'Final Results' : 'Simulation Preview (not saved)'}
                          </span>
                          {result.jackpotRolledOver && (
                            <Badge variant="warning" className="text-xs">Jackpot Rolled Over</Badge>
                          )}
                        </div>

                        <div className="flex gap-2 flex-wrap">
                          <span className="text-xs text-gray-400">Winning numbers:</span>
                          {result.winningNumbers.map(n => (
                            <span
                              key={n}
                              className="w-8 h-8 rounded-full bg-[#00C896] text-[#0A0A0F] text-xs font-bold flex items-center justify-center"
                            >
                              {n}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-[#15151A] border border-[#222228] rounded-lg p-3 text-center">
                            <Users className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                            <div className="text-lg font-bold text-white">{result.activeSubscriberCount}</div>
                            <div className="text-xs text-gray-500">Active subs</div>
                          </div>
                          <div className="bg-[#15151A] border border-[#222228] rounded-lg p-3 text-center">
                            <Trophy className="w-4 h-4 text-yellow-500 mx-auto mb-1" />
                            <div className="text-lg font-bold text-white">{result.matchStats.m5}</div>
                            <div className="text-xs text-gray-500">Jackpot winners</div>
                            <div className="text-xs text-[#00C896] font-medium">
                              £{result.pools.jackpotTier.toFixed(2)} pool
                            </div>
                          </div>
                          <div className="bg-[#15151A] border border-[#222228] rounded-lg p-3 text-center">
                            <div className="text-lg font-bold text-white">{result.matchStats.m4}</div>
                            <div className="text-xs text-gray-500">4-match winners</div>
                            <div className="text-xs text-[#00C896] font-medium">
                              £{result.pools.fourMatchTier.toFixed(2)} pool
                            </div>
                          </div>
                          <div className="bg-[#15151A] border border-[#222228] rounded-lg p-3 text-center">
                            <div className="text-lg font-bold text-white">{result.matchStats.m3}</div>
                            <div className="text-xs text-gray-500">3-match winners</div>
                            <div className="text-xs text-[#00C896] font-medium">
                              £{result.pools.threeMatchTier.toFixed(2)} pool
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm text-gray-500">
                            Total prize pool: <span className="text-white font-bold">£{result.pools.totalPool.toFixed(2)}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
