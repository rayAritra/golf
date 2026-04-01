"use client"

import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

interface DrawChartPoint {
  name: string
  jackpot: number
  fourMatch: number
  threeMatch: number
  winners: number
}

interface CharityChartPoint {
  name: string
  amount: number
}

export function PrizePoolChart({ data }: { data: DrawChartPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        No published draws yet
      </div>
    )
  }
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="jackpotGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00C896" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00C896" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
          <XAxis dataKey="name" stroke="#A0A0AA" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis stroke="#A0A0AA" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `£${v}`} />
          <Tooltip
            contentStyle={{ backgroundColor: '#15151A', borderColor: '#222228', borderRadius: '8px' }}
            itemStyle={{ color: '#FAFAFA' }}
            formatter={(v) => typeof v === 'number' ? `£${v.toFixed(2)}` : v}
          />
          <Area type="monotone" dataKey="jackpot" name="Jackpot" stroke="#00C896" strokeWidth={2} fill="url(#jackpotGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CharityContributionsChart({ data }: { data: CharityChartPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        No active subscribers with charities
      </div>
    )
  }
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#222228" horizontal={false} />
          <XAxis type="number" stroke="#A0A0AA" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `£${v}`} />
          <YAxis dataKey="name" type="category" stroke="#A0A0AA" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={110} />
          <Tooltip
            contentStyle={{ backgroundColor: '#15151A', borderColor: '#222228', borderRadius: '8px' }}
            itemStyle={{ color: '#FAFAFA' }}
            formatter={(v) => typeof v === 'number' ? `£${v.toFixed(2)}/mo` : v}
          />
          <Bar dataKey="amount" fill="#00C896" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
