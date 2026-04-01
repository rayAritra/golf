import { createAdminClient } from '@/lib/supabase/server'
import { calculatePrizePools } from '@/lib/prize-calculator'

export async function generateWinningNumbers(): Promise<number[]> {
  const numbers = new Set<number>()
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1)
  }
  return Array.from(numbers).sort((a, b) => a - b)
}

/**
 * Algorithmic draw: picks 5 numbers weighted by frequency across all user scores.
 * weightDirection='most_frequent' biases toward numbers users score often.
 * weightDirection='least_frequent' biases toward rare numbers, harder to match.
 */
export async function generateAlgorithmicNumbers(
  allUserScores: number[],
  weightDirection: 'most_frequent' | 'least_frequent'
): Promise<number[]> {
  // Count frequency of each number 1-45
  const freq = new Array(46).fill(0)
  allUserScores.forEach(s => { if (s >= 1 && s <= 45) freq[s]++ })

  const maxFreq = Math.max(...freq.slice(1)) || 1

  // Weighted random selection without replacement
  const remaining = Array.from({ length: 45 }, (_, i) => i + 1)
  const selected: number[] = []

  while (selected.length < 5 && remaining.length > 0) {
    const weights = remaining.map(n => {
      const f = freq[n] || 0
      return weightDirection === 'most_frequent'
        ? f + 1                    // higher freq → more likely
        : (maxFreq - f) + 1       // lower freq → more likely
    })

    const totalWeight = weights.reduce((a, b) => a + b, 0)
    let rand = Math.random() * totalWeight
    let idx = 0
    for (idx = 0; idx < weights.length - 1; idx++) {
      rand -= weights[idx]
      if (rand <= 0) break
    }

    const chosen = remaining[idx]
    selected.push(chosen)
    remaining.splice(idx, 1)
  }

  return selected.sort((a, b) => a - b)
}

export interface DrawSimulationResult {
  winningNumbers: number[]
  pools: ReturnType<typeof calculatePrizePools>
  activeSubscriberCount: number
  entries: Array<{
    userId: string
    userScores: number[]
    matchCount: number
    prizeAmount: number
  }>
  matchStats: { m5: number; m4: number; m3: number }
  jackpotRolledOver: boolean
}

/**
 * Pure simulation — runs draw logic and returns results WITHOUT writing to DB.
 * Used by the admin "Simulate" button.
 */
export async function runDrawSimulation(drawId: string): Promise<DrawSimulationResult> {
  const supabase = await createAdminClient()

  const { data: draw, error: drawError } = await supabase
    .from('draws').select('*').eq('id', drawId).single()
  if (drawError || !draw) throw new Error('Draw not found')

  // Look up previous month jackpot rollover if this draw inherits one
  let jackpotRollover = 0
  const drawMonthDate = new Date(draw.draw_month)
  const prevMonthDate = new Date(drawMonthDate)
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1)
  const prevMonthStr = prevMonthDate.toISOString().split('T')[0]

  const { data: prevDraw } = await supabase
    .from('draws')
    .select('jackpot_amount, jackpot_rolled_over')
    .eq('draw_month', prevMonthStr)
    .eq('status', 'published')
    .eq('jackpot_rolled_over', true)
    .maybeSingle()

  if (prevDraw?.jackpot_rolled_over) {
    jackpotRollover = Number(prevDraw.jackpot_amount) || 0
  }

  // Count active subscribers
  const { count: activeCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active')

  const activeSubscriberCount = activeCount || 0
  const pools = calculatePrizePools(activeSubscriberCount, jackpotRollover)

  // Get all active users and their scores
  const { data: activeUsers } = await supabase
    .from('users').select('id').eq('subscription_status', 'active')
  const userIds = activeUsers?.map(u => u.id) || []

  const { data: allScores } = userIds.length > 0
    ? await supabase.from('golf_scores').select('user_id, score').in('user_id', userIds)
    : { data: [] }

  const scoresByUser: Record<string, number[]> = {}
  userIds.forEach(uid => { scoresByUser[uid] = [] })
  allScores?.forEach(s => { scoresByUser[s.user_id]?.push(s.score) })

  // Generate winning numbers
  let winningNumbers: number[]
  if (draw.winning_numbers?.length === 5) {
    winningNumbers = draw.winning_numbers
  } else if (draw.draw_type === 'algorithmic' && draw.weight_direction) {
    const allScoreValues = Object.values(scoresByUser).flat()
    winningNumbers = await generateAlgorithmicNumbers(
      allScoreValues,
      draw.weight_direction as 'most_frequent' | 'least_frequent'
    )
  } else {
    winningNumbers = await generateWinningNumbers()
  }

  // Match user scores (must have exactly 5 scores to qualify)
  const entries: DrawSimulationResult['entries'] = []
  const matchStats = { m5: 0, m4: 0, m3: 0 }

  for (const userId of Object.keys(scoresByUser)) {
    const uScores = scoresByUser[userId]
    if (uScores.length < 5) continue

    const matchCount = uScores.filter(s => winningNumbers.includes(s)).length
    if (matchCount >= 3) {
      if (matchCount === 5) matchStats.m5++
      else if (matchCount === 4) matchStats.m4++
      else matchStats.m3++
      entries.push({ userId, userScores: uScores, matchCount, prizeAmount: 0 })
    }
  }

  // Calculate prize amounts per winner
  entries.forEach(entry => {
    if (entry.matchCount === 5 && matchStats.m5 > 0)
      entry.prizeAmount = pools.jackpotTier / matchStats.m5
    else if (entry.matchCount === 4 && matchStats.m4 > 0)
      entry.prizeAmount = pools.fourMatchTier / matchStats.m4
    else if (entry.matchCount === 3 && matchStats.m3 > 0)
      entry.prizeAmount = pools.threeMatchTier / matchStats.m3
  })

  const jackpotRolledOver = matchStats.m5 === 0

  return {
    winningNumbers,
    pools,
    activeSubscriberCount,
    entries,
    matchStats,
    jackpotRolledOver,
  }
}

/**
 * Publish draw — runs simulation and writes all results to DB.
 * Used by the admin "Publish" button.
 */
export async function publishDraw(drawId: string): Promise<DrawSimulationResult> {
  const supabase = await createAdminClient()

  const { data: draw } = await supabase
    .from('draws').select('status').eq('id', drawId).single()
  if (!draw) throw new Error('Draw not found')
  if (draw.status === 'published') throw new Error('Draw is already published')

  const result = await runDrawSimulation(drawId)
  const { winningNumbers, pools, activeSubscriberCount, entries, matchStats, jackpotRolledOver } = result

  // Save prize pool record
  await supabase.from('prize_pools').upsert(
    {
      draw_id: drawId,
      active_subscriber_count: activeSubscriberCount,
      total_pool: pools.totalPool,
      jackpot_tier: pools.jackpotTier,
      four_match_tier: pools.fourMatchTier,
      three_match_tier: pools.threeMatchTier,
    },
    { onConflict: 'draw_id' }
  )

  // Save draw entries for winners (3+ matches)
  if (entries.length > 0) {
    await supabase.from('draw_entries').insert(
      entries.map(e => ({
        draw_id: drawId,
        user_id: e.userId,
        user_scores: e.userScores,
        match_count: e.matchCount,
        prize_amount: e.prizeAmount,
      }))
    )
  }

  // Mark draw as published with final numbers and amounts
  await supabase.from('draws').update({
    status: 'published',
    winning_numbers: winningNumbers,
    jackpot_amount: pools.jackpotTier,
    four_match_pool: pools.fourMatchTier,
    three_match_pool: pools.threeMatchTier,
    jackpot_rolled_over: jackpotRolledOver,
  }).eq('id', drawId)

  return result
}
