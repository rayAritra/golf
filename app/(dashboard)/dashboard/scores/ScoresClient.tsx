"use client"
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Pencil, Trash2, Calendar, Check, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Score {
  id: string
  score: number
  played_at: string
}

export default function ScoresPageClient({
  initialScores,
  previewMode = false,
}: {
  initialScores: Score[]
  previewMode?: boolean
}) {
  const [scores, setScores] = useState(initialScores)
  const [score, setScore] = useState<number | ''>('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editScore, setEditScore] = useState<number | ''>('')
  const [editDate, setEditDate] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!score || !date) return

    if (previewMode) {
      setScores((currentScores) => [
        {
          id: `preview-${crypto.randomUUID()}`,
          score: Number(score),
          played_at: date,
        },
        ...currentScores,
      ].slice(0, 5))
      setScore('')
      setDate('')
      return
    }

    setLoading(true)

    const res = await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: Number(score), played_at: date }),
    })

    if (res.ok) {
      setScore('')
      setDate('')
      router.refresh()
    }
    setLoading(false)
  }

  const startEdit = (s: Score) => {
    setEditingId(s.id)
    setEditScore(s.score)
    setEditDate(s.played_at)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditScore('')
    setEditDate('')
  }

  const saveEdit = async (id: string) => {
    if (previewMode) {
      setScores((currentScores) =>
        currentScores.map((currentScore) =>
          currentScore.id === id
            ? { ...currentScore, score: Number(editScore), played_at: editDate }
            : currentScore
        )
      )
      cancelEdit()
      return
    }

    const res = await fetch(`/api/scores/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: Number(editScore), played_at: editDate }),
    })

    if (res.ok) {
      cancelEdit()
      router.refresh()
    }
  }

  const deleteScore = async (id: string) => {
    if (previewMode) {
      setScores((currentScores) => currentScores.filter((currentScore) => currentScore.id !== id))
      return
    }

    if (!confirm('Remove this score?')) return
    const res = await fetch(`/api/scores/${id}`, { method: 'DELETE' })
    if (res.ok) router.refresh()
  }

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Your Scores</h1>
        <p className="text-gray-400 mt-2 font-sans">
          Log your Stableford scores. We keep a rolling 5 — your oldest score is removed when you add a 6th.
        </p>
      </div>

      {previewMode && (
        <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-4 text-sm text-sky-200">
          You are exploring preview data. Add, edit, and delete actions only update this local demo view.
        </div>
      )}

      <Card className="border-[#00C896]/30 overflow-hidden shadow-[0_0_30px_rgba(0,200,150,0.05)]">
        <div className="h-1 w-full bg-gradient-to-r from-[#00C896] to-[#00C896]/20" />
        <CardContent className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium text-gray-300">Stableford Points (1–45)</label>
              <Input
                type="number"
                min={1}
                max={45}
                required
                value={score}
                onChange={e => setScore(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 36"
                className="bg-black text-lg font-syne"
              />
            </div>
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium text-gray-300">Date Played</label>
              <Input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="bg-black"
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <Button type="submit" className="w-full sm:w-auto h-12 px-8" disabled={loading}>
              {loading ? 'Adding...' : 'Add Score'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-syne font-bold text-xl text-white">Recent Logged Scores</h3>

        {scores.length === 0 ? (
          <div className="border border-dashed border-[#222228] bg-black/50 rounded-xl p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-medium">No scores logged yet.</p>
            <p className="text-sm text-gray-500 mt-1">Submit your first round above to qualify for the draw.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scores.map((s, idx) => (
              <div
                key={s.id}
                className="group relative bg-[#15151A] border border-[#222228] p-5 rounded-xl hover:border-gray-600 transition-colors animate-in slide-in-from-bottom"
                style={{ animationDelay: `${idx * 80}ms`, animationFillMode: 'both' }}
              >
                {editingId === s.id ? (
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-xs text-gray-400 mb-1 block">Points</label>
                        <Input
                          type="number"
                          min={1}
                          max={45}
                          value={editScore}
                          onChange={e => setEditScore(Number(e.target.value))}
                          className="bg-black h-9 text-sm"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-gray-400 mb-1 block">Date</label>
                        <Input
                          type="date"
                          value={editDate}
                          onChange={e => setEditDate(e.target.value)}
                          className="bg-black h-9 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(s.id)} className="flex-1 h-8 text-xs">
                        <Check className="w-3 h-3 mr-1" /> Save
                      </Button>
                      <Button size="sm" variant="secondary" onClick={cancelEdit} className="flex-1 h-8 text-xs">
                        <X className="w-3 h-3 mr-1" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-4xl font-syne font-bold text-white mb-1">
                        {s.score}{' '}
                        <span className="text-sm text-gray-500 font-sans font-normal uppercase tracking-widest">pts</span>
                      </div>
                      <div className="text-sm text-gray-400 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {new Date(s.played_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button
                        onClick={() => startEdit(s)}
                        className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteScore(s.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
