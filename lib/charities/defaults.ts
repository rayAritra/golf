import { createAdminClient } from '@/lib/supabase/server'

export interface CharitySeed {
  name: string
  description: string
  image_url: string
  website_url: string
  is_featured: boolean
  upcoming_events: Array<{
    title: string
    date: string
    description: string
  }>
}

export interface SignupCharity {
  id: string
  name: string
  description: string
  image_url: string
}

export const defaultCharities: CharitySeed[] = [
  {
    name: 'Macmillan Cancer Support',
    description:
      'Macmillan provides medical, emotional, practical and financial support to people living with cancer, and campaigns for better cancer care.',
    image_url: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800',
    website_url: 'https://www.macmillan.org.uk',
    is_featured: true,
    upcoming_events: [
      {
        title: 'Golf Day Fundraiser',
        date: '2026-05-15',
        description: 'Annual charity golf day raising funds for cancer care.',
      },
    ],
  },
  {
    name: 'British Heart Foundation',
    description:
      'The British Heart Foundation funds research into heart and circulatory disease and helps people live longer, healthier lives.',
    image_url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
    website_url: 'https://www.bhf.org.uk',
    is_featured: false,
    upcoming_events: [
      {
        title: 'Heart Health Walk',
        date: '2026-04-20',
        description: 'A sponsored walk to raise funds for heart research.',
      },
    ],
  },
  {
    name: 'Alzheimer’s Research UK',
    description:
      'Alzheimer’s Research UK is the UK’s leading dementia research charity, working toward prevention, treatment, and ultimately a cure.',
    image_url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
    website_url: 'https://www.alzheimersresearchuk.org',
    is_featured: false,
    upcoming_events: [
      {
        title: 'Memory Walk 2026',
        date: '2026-09-14',
        description: 'Walk to raise awareness and funds for dementia research.',
      },
    ],
  },
]

export function getFallbackSignupCharities(): SignupCharity[] {
  return defaultCharities.map((charity, index) => ({
    id: `fallback-charity-${index + 1}`,
    name: charity.name,
    description: charity.description,
    image_url: charity.image_url,
  }))
}

export async function ensureDefaultCharities(): Promise<SignupCharity[]> {
  try {
    const supabase = await createAdminClient()

    const { count, error: countError } = await supabase
      .from('charities')
      .select('*', { count: 'exact', head: true })

    if (countError) {
      return getFallbackSignupCharities()
    }

    if ((count || 0) === 0) {
      const { error: insertError } = await supabase.from('charities').insert(defaultCharities)
      if (insertError) {
        return getFallbackSignupCharities()
      }
    }

    const { data, error } = await supabase
      .from('charities')
      .select('id, name, description, image_url')
      .order('name', { ascending: true })

    if (error || !data || data.length === 0) {
      return getFallbackSignupCharities()
    }

    return data
  } catch {
    return getFallbackSignupCharities()
  }
}
