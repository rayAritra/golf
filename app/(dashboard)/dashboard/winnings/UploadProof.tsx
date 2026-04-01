"use client"
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { UploadCloud, FileImage, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function UploadProofClient({
  drawEntryId,
  previewMode = false,
}: {
  drawEntryId: string
  previewMode?: boolean
}) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  const handleUpload = async () => {
    if (!file) return

    if (previewMode) {
      setDone(true)
      return
    }

    setUploading(true)
    setError('')

    // 1. Upload to Supabase Storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${drawEntryId}-${Math.random()}.${fileExt}`
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('winner-proofs')
      .upload(`proofs/${fileName}`, file, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('winner-proofs')
      .getPublicUrl(`proofs/${fileName}`)

    // 2. Submit verification request to API
    const res = await fetch('/api/winners/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        draw_entry_id: drawEntryId,
        proof_screenshot_url: publicUrl
      })
    })

    if (res.ok) {
      setDone(true)
    } else {
      setError('Proof uploaded but verification failed. Please contact admin.')
    }
    setUploading(false)
  }

  if (done) return (
    <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center justify-center gap-2 text-emerald-500 font-medium text-sm">
      <ShieldCheck className="w-5 h-5" /> Evidence Submitted successfully.
    </div>
  )

  return (
    <div className="mt-4 p-5 bg-[#15151A] rounded-xl border border-[#222228]">
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <label className="flex flex-1 w-full h-12 border-2 border-dashed border-[#222228] hover:border-emerald-500 rounded-xl cursor-pointer items-center justify-center transition-colors">
          <input type="file" className="hidden" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <div className="flex items-center gap-2 text-sm text-gray-400">
            {file ? <><FileImage className="w-4 h-4 text-emerald-500" /> <span className="text-white truncate max-w-[150px]">{file.name}</span></> : <><UploadCloud className="w-4 h-4" /> Upload Scorecard Screenshot</>}
          </div>
        </label>
        <Button onClick={handleUpload} disabled={uploading || !file} size="sm" className="w-full sm:w-auto px-6 h-12">
          {uploading ? 'Uploading...' : 'Submit Proof'}
        </Button>
      </div>
      {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
    </div>
  )
}
