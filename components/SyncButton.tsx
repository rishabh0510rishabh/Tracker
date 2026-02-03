'use client'

import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export default function SyncButton() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSync = async () => {
        setLoading(true)
        const toastId = toast.loading('Syncing data...')

        try {
            // 1. Sync GitHub
            const ghRes = await fetch('/api/sync-github')

            if (ghRes.ok) {
                toast.success('Data Synced', { id: toastId })
                router.refresh()
            } else {
                toast.error('Sync Failed', { id: toastId })
            }
        } catch (error) {
            toast.error('Network Error', { id: toastId })
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleSync}
            disabled={loading}
            className="glass px-4 py-2 rounded-full text-sm font-medium hover:bg-white/5 transition-all text-zinc-300 hover:text-white disabled:opacity-50 flex items-center gap-2"
        >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Sync Data
        </button>
    )
}
