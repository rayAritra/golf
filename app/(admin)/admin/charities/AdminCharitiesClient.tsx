"use client"
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Pencil, Trash2, Plus, Calendar } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CharityEvent {
  title: string
  date: string
  description: string
}

interface Charity {
  id: string
  name: string
  description: string
  image_url: string | null
  website_url: string | null
  is_featured: boolean
  upcoming_events: CharityEvent[] | null
}

export default function AdminCharitiesClient({ initialCharities }: { initialCharities: Charity[] }) {
  const [charities, setCharities] = useState(initialCharities)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string|null>(null)
  
  const router = useRouter()

  // Form State
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)
  const [upcomingEventsJson, setUpcomingEventsJson] = useState('[]')

  const openNew = () => {
    setEditingId(null)
    setName('')
    setDescription('')
    setImageUrl('')
    setWebsiteUrl('')
    setIsFeatured(false)
    setUpcomingEventsJson('[]')
    setIsModalOpen(true)
  }

  const openEdit = (c: Charity) => {
    setEditingId(c.id)
    setName(c.name)
    setDescription(c.description || '')
    setImageUrl(c.image_url || '')
    setWebsiteUrl(c.website_url || '')
    setIsFeatured(c.is_featured || false)
    setUpcomingEventsJson(JSON.stringify(c.upcoming_events || [], null, 2))
    setIsModalOpen(true)
  }

  const save = async () => {
    let upcomingEvents: CharityEvent[]

    try {
      const parsed = JSON.parse(upcomingEventsJson || '[]')
      upcomingEvents = Array.isArray(parsed) ? parsed : []
    } catch {
      return
    }

    const payload = {
      name,
      description,
      image_url: imageUrl,
      website_url: websiteUrl,
      is_featured: isFeatured,
      upcoming_events: upcomingEvents,
    }
    
    if (editingId) {
       await fetch(`/api/admin/charities/${editingId}`, {
         method: 'PUT',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(payload)
       })
       setCharities(charities.map(c => c.id === editingId ? { ...c, ...payload } : c))
    } else {
       await fetch(`/api/admin/charities`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(payload)
       })
       router.refresh()
    }
    setIsModalOpen(false)
  }

  const remove = async (id: string, nameParam: string) => {
    if(!confirm(`Are you sure you want to completely delete ${nameParam}?`)) return
    await fetch(`/api/admin/charities/${id}`, { method: 'DELETE' })
    setCharities(charities.filter(c => c.id !== id))
  }

  return (
    <div className="relative h-full flex flex-col space-y-6">
       <div className="flex justify-between items-center">
         <div>
           <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Organization Partners</h1>
           <p className="text-gray-400 mt-2">Manage the foundational charities available to subscribers.</p>
         </div>
         <Button onClick={openNew} className="flex items-center gap-2">
           <Plus className="w-4 h-4"/> Add Charity
         </Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {charities.map(c => (
           <Card key={c.id} className="bg-[#15151A] border-[#222228] flex flex-col">
              <div className="h-40 bg-black relative border-b border-[#222228] overflow-hidden">
                {c.image_url && <img src={c.image_url} alt={c.name} className="w-full h-full object-cover opacity-60" />}
                {c.is_featured && <div className="absolute top-3 left-3 bg-[#00C896] text-black text-[10px] font-bold uppercase py-0.5 px-2 rounded-full tracking-widest">Featured</div>}
                
                <div className="absolute top-3 right-3 flex gap-2">
                  <button onClick={() => openEdit(c)} className="w-8 h-8 rounded-full bg-black/50 hover:bg-black border border-[#222228] flex items-center justify-center text-gray-300 hover:text-white backdrop-blur-sm transition-colors"><Pencil className="w-4 h-4"/></button>
                  <button onClick={() => remove(c.id, c.name)} className="w-8 h-8 rounded-full bg-black/50 hover:bg-black border border-[#222228] flex items-center justify-center text-red-500/80 hover:text-red-500 backdrop-blur-sm transition-colors"><Trash2 className="w-4 h-4"/></button>
                </div>
              </div>
              <CardContent className="p-6 flex flex-col flex-1">
                 <h3 className="font-syne font-bold text-xl text-white mb-2">{c.name}</h3>
                 <p className="text-sm text-gray-400 line-clamp-3 mb-4 flex-1">{c.description}</p>
                 <div className="text-xs text-gray-500 font-medium flex items-center gap-1.5 pt-4 border-t border-[#222228]">
                   <Calendar className="w-4 h-4" /> {c.upcoming_events?.length || 0} Upcoming Events
                 </div>
              </CardContent>
           </Card>
         ))}
       </div>

       {isModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
           <div className="bg-[#15151A] w-full max-w-lg rounded-2xl border border-[#222228] shadow-2xl flex flex-col slide-in-from-bottom-8">
             <div className="p-6 border-b border-[#222228] flex justify-between items-center">
               <h2 className="text-xl font-bold font-syne text-white">{editingId ? 'Edit Partner' : 'Add New Partner'}</h2>
               <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white">✕</button>
             </div>
             <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
               <div>
                  <label className="text-sm font-medium text-gray-400 mb-1.5 block">Organization Name</label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Make-A-Wish Foundation" />
               </div>
               <div>
                  <label className="text-sm font-medium text-gray-400 mb-1.5 block">Public Description</label>
                  <textarea 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    placeholder="Enter full description..."
                    className="w-full bg-black border border-[#222228] rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#00C896] min-h-[100px]"
                  />
               </div>
               <div>
                  <label className="text-sm font-medium text-gray-400 mb-1.5 block">Image URL <span className="text-xs text-gray-600">(Unsplash etc)</span></label>
                  <Input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." />
               </div>
               <div>
                  <label className="text-sm font-medium text-gray-400 mb-1.5 block">Website URL</label>
                  <Input value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://..." />
               </div>
               <div>
                  <label className="text-sm font-medium text-gray-400 mb-1.5 block">Upcoming Events JSON</label>
                  <textarea 
                    value={upcomingEventsJson}
                    onChange={e => setUpcomingEventsJson(e.target.value)}
                    placeholder='[{"title":"Fundraiser","date":"2026-05-01","description":"Event details"}]'
                    className="w-full bg-black border border-[#222228] rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#00C896] min-h-[120px] font-mono"
                  />
               </div>
               <div className="flex items-center gap-3 bg-black p-4 rounded-xl border border-[#222228]">
                  <input type="checkbox" id="feat" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} className="w-5 h-5 accent-[#00C896] bg-black border border-[#222228] rounded" />
                  <label htmlFor="feat" className="text-sm font-medium text-white select-none">Mark as Featured Charity <span className="block text-xs text-gray-500 mt-0.5">Places this charity on the homepage. Only one should be active at a time.</span></label>
               </div>
             </div>
             <div className="p-6 border-t border-[#222228] flex justify-end gap-4 bg-black/50">
               <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
               <Button onClick={save}>Save Entity</Button>
             </div>
           </div>
         </div>
       )}
    </div>
  )
}
