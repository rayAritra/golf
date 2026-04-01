"use client"
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Heart, Search } from 'lucide-react'
import Link from 'next/link'

interface Charity {
  id: string
  name: string
  description: string
  image_url: string | null
  is_featured?: boolean
}

export default function CharitiesClient({ initialCharities }: { initialCharities: Charity[] }) {
  const [search, setSearch] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  const filtered = initialCharities.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchesFeatured = featuredOnly ? c.is_featured : true
    return matchesSearch && matchesFeatured
  })

  return (
    <div className="space-y-8">
      {/* Filtering */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-[#15151A] p-4 rounded-2xl border border-[#222228]">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input 
             placeholder="Search organizations..." 
             className="pl-10 border-none bg-black"
             value={search}
             onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button 
            onClick={() => setFeaturedOnly(!featuredOnly)}
            className={`px-4 py-2 text-sm font-bold rounded-full transition-colors ${featuredOnly ? 'bg-[#00C896] text-black' : 'bg-black border border-[#222228] text-gray-400 hover:text-white'}`}
          >
            Featured Only
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 text-gray-500 italic">No charities found matching your search.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(charity => (
             <Card key={charity.id} className="group hover:border-gray-500 transition-colors flex flex-col h-full bg-[#15151A]">
               <div className="aspect-[4/3] w-full bg-black relative border-b border-[#222228] overflow-hidden">
                 {charity.image_url ? (
                   <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center">
                     <Heart className="w-8 h-8 text-gray-700" />
                   </div>
                 )}
                 {charity.is_featured && <div className="absolute top-3 left-3 bg-[#00C896] text-black text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">Featured</div>}
               </div>
               <CardContent className="p-6 flex flex-col flex-grow">
                 <h3 className="font-syne text-xl font-bold text-white mb-2 line-clamp-1">{charity.name}</h3>
                 <p className="text-sm text-gray-400 mb-6 line-clamp-3 leading-relaxed flex-grow">{charity.description}</p>
                 <Link href={`/charities/${charity.id}`} className="block text-center w-full py-3 bg-white/5 border border-[#222228] hover:bg-white hover:text-black rounded-full text-sm font-bold transition-colors">
                    View Profile
                 </Link>
               </CardContent>
             </Card>
          ))}
        </div>
      )}
    </div>
  )
}
