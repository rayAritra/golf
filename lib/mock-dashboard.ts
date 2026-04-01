export const mockCharities = [
  {
    id: 'charity-1',
    name: 'Macmillan Cancer Support',
    description:
      'Macmillan provides medical, emotional, practical and financial support to people living with cancer.',
    image_url: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800',
  },
  {
    id: 'charity-2',
    name: 'British Heart Foundation',
    description:
      'The British Heart Foundation funds research into heart and circulatory disease and helps people live longer, healthier lives.',
    image_url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
  },
  {
    id: 'charity-3',
    name: 'Alzheimer’s Research UK',
    description:
      'Alzheimer’s Research UK is the UK’s leading dementia research charity, working toward prevention, treatment, and a cure.',
    image_url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
  },
]

export const mockProfile = {
  full_name: 'Alex Fairway',
  subscription_status: 'active' as const,
  subscription_renewal_date: '2026-05-15T00:00:00.000Z',
  charity_contribution_percentage: 20,
  selected_charity_id: 'charity-1',
  charities: { name: 'Macmillan Cancer Support' },
}

export const mockScores = [
  { id: 'score-1', score: 38, played_at: '2026-03-30' },
  { id: 'score-2', score: 34, played_at: '2026-03-24' },
  { id: 'score-3', score: 36, played_at: '2026-03-17' },
  { id: 'score-4', score: 32, played_at: '2026-03-10' },
  { id: 'score-5', score: 40, played_at: '2026-03-03' },
]

export const mockDrawEntries = [
  {
    id: 'draw-entry-1',
    user_scores: [38, 34, 36, 32, 40],
    match_count: 4,
    prize_amount: 125.0,
    draws: {
      draw_month: '2026-03-01',
      jackpot_amount: 500,
      four_match_pool: 275,
      three_match_pool: 180,
      winning_numbers: [38, 12, 34, 9, 40],
    },
  },
  {
    id: 'draw-entry-2',
    user_scores: [30, 27, 35, 31, 29],
    match_count: 2,
    prize_amount: 0,
    draws: {
      draw_month: '2026-02-01',
      jackpot_amount: 450,
      four_match_pool: 225,
      three_match_pool: 170,
      winning_numbers: [27, 31, 8, 14, 22],
    },
  },
]

export const mockWinnings = [
  {
    id: 'winning-1',
    match_count: 4,
    prize_amount: 125,
    draws: { draw_month: '2026-03-01' },
    winner_verifications: [
      {
        status: 'approved',
        payout_status: 'paid',
        proof_screenshot_url: '#',
      },
    ],
  },
  {
    id: 'winning-2',
    match_count: 3,
    prize_amount: 55,
    draws: { draw_month: '2026-01-01' },
    winner_verifications: [],
  },
]
