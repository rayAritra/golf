/**
 * Prize Pool Calculator
 * PRD: 50% of subscription fee goes to prize pool
 * Split: 40% jackpot (5-match, rolls over), 35% four-match, 25% three-match
 */

export function calculatePrizePools(
  activeSubscriberCount: number,
  jackpotRollover: number = 0,
  monthlyFee: number = 9.99
) {
  // 50% of subscription fee allocated to prize pool per subscriber
  const prizeContributionPerUser = monthlyFee * 0.5
  const newPool = activeSubscriberCount * prizeContributionPerUser

  // PRD splits: 40% jackpot, 35% four-match, 25% three-match
  // Jackpot tier includes any rollover from previous month with no 5-match winner
  const jackpotTier = newPool * 0.40 + jackpotRollover
  const fourMatchTier = newPool * 0.35
  const threeMatchTier = newPool * 0.25
  const totalPool = jackpotTier + fourMatchTier + threeMatchTier

  return {
    totalPool,
    newPool,
    jackpotTier,
    fourMatchTier,
    threeMatchTier,
  }
}
