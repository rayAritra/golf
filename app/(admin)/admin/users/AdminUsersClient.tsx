"use client"
import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Search } from 'lucide-react'

interface AdminUser {
  id: string
  full_name: string
  email: string
  subscription_status: string
  charity_contribution_percentage: number
  charities: { name: string } | null
  golf_scores?: Array<{ count: number }>
}

export default function AdminUsersClient({ initialUsers }: { initialUsers: AdminUser[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  
  const filtered = users.filter(u => 
    u.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription_status: status })
    })
    if (res.ok) {
      setUsers(users.map(u => u.id === id ? { ...u, subscription_status: status } : u))
      if (selectedUser?.id === id) {
        setSelectedUser({ ...selectedUser, subscription_status: status })
      }
    }
  }

  return (
    <div className="relative h-full flex flex-col space-y-6">
       <div>
         <h1 className="text-3xl font-syne font-bold text-white tracking-tight">Platform Members</h1>
         <p className="text-gray-400 mt-2">Manage all active, inactive, and cancelled subscribers.</p>
       </div>
       
       <div className="flex items-center gap-4 bg-[#15151A] p-4 rounded-xl border border-[#222228]">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email..." 
              className="pl-10 border-none bg-black"
            />
          </div>
       </div>

       <div className="bg-[#15151A] border border-[#222228] rounded-xl overflow-hidden overflow-x-auto min-h-[500px]">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-black/50 border-b border-[#222228]">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-400">Name & Email</th>
                <th className="px-6 py-4 font-medium text-gray-400">Status</th>
                <th className="px-6 py-4 font-medium text-gray-400">Charity</th>
                <th className="px-6 py-4 font-medium text-gray-400">Scores</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222228]">
              {filtered.map(user => (
                <tr key={user.id} onClick={() => setSelectedUser(user)} className="hover:bg-[#222228]/50 cursor-pointer transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white">{user.full_name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={user.subscription_status === 'active' ? 'success' : 'warning'} className="capitalize">{user.subscription_status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-white trancate max-w-[200px]">{user.charities?.name || 'None'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold font-syne text-[#00C896]">{user.golf_scores?.[0]?.count || 0}/5</div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                   <td colSpan={4} className="text-center py-12 text-gray-500">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
       </div>

       {/* Slide-out or Modal for User Panel */}
       {selectedUser && (
         <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={() => setSelectedUser(null)}>
           <div className="w-full max-w-md bg-[#15151A] border-l border-[#222228] h-full shadow-2xl slide-in-from-right animate-in flex flex-col" onClick={e => e.stopPropagation()}>
             <div className="p-6 border-b border-[#222228] flex justify-between items-center">
               <h2 className="text-xl font-bold font-syne text-white">Member Profile</h2>
               <button onClick={() => setSelectedUser(null)} className="text-gray-500 hover:text-white">✕</button>
             </div>
             <div className="p-6 overflow-y-auto space-y-6">
               <div>
                  <div className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-1">Subscriber</div>
                  <div className="text-2xl font-bold text-white">{selectedUser.full_name}</div>
                  <div className="text-gray-400">{selectedUser.email}</div>
                  <div className="text-xs text-gray-500 mt-2 font-mono break-all bg-black p-2 rounded-md">ID: {selectedUser.id}</div>
               </div>

               <div className="bg-black border border-[#222228] p-4 rounded-xl space-y-4">
                 <div className="flex justify-between items-center">
                   <div className="text-sm font-medium text-gray-400">Current Status</div>
                   <select 
                     value={selectedUser.subscription_status} 
                     onChange={(e) => handleUpdateStatus(selectedUser.id, e.target.value)}
                     className="bg-[#15151A] text-white text-sm rounded-md border border-[#222228] px-2 py-1 outline-none focus:border-[#00C896]"
                   >
                     <option value="active">Active</option>
                     <option value="inactive">Inactive</option>
                     <option value="lapsed">Lapsed</option>
                     <option value="cancelled">Cancelled</option>
                   </select>
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-[#222228]">
                   <div className="text-sm font-medium text-gray-400">Selected Cause</div>
                   <div className="text-sm text-white font-medium">{selectedUser.charities?.name || 'None'} ({selectedUser.charity_contribution_percentage}%)</div>
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-[#222228]">
                   <div className="text-sm font-medium text-gray-400">Total Scores Logged</div>
                   <div className="text-sm text-[#00C896] font-syne font-bold text-xl">{selectedUser.golf_scores?.[0]?.count || 0}</div>
                 </div>
               </div>
             </div>
           </div>
         </div>
       )}
    </div>
  )
}
