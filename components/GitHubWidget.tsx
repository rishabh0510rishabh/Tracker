'use client'

import { useState } from 'react'
import { RefreshCw, GitPullRequest, CircleDot, ExternalLink } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

type GitHubItem = {
    id: number
    type: 'issue' | 'pr'
    title: string
    repo_name: string
    status: string
    url: string
}

export default function GitHubWidget({ initialData }: { initialData: GitHubItem[] }) {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const refreshGitHub = async () => {
        setLoading(true)
        const toastId = toast.loading('Syncing with GitHub...')

        try {
            const res = await fetch('/api/sync-github')
            if (res.ok) {
                router.refresh()
                toast.success('GitHub Synced', { id: toastId })
            } else {
                toast.error('Sync Failed', { id: toastId })
            }
        } catch (e) {
            toast.error('Network Error', { id: toastId })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="glass-card rounded-2xl p-5 h-full flex flex-col relative overflow-hidden group">
            {/* Ambient Background Gradient */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex items-center justify-between mb-4 relative z-10">
                <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">GitHub Activity</h3>
                <button
                    onClick={refreshGitHub}
                    disabled={loading}
                    className={`p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 transition-all ${loading ? 'animate-spin' : ''}`}
                >
                    <RefreshCw size={14} />
                </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] scrollbar-thin scrollbar-thumb-zinc-800 pr-1 relative z-10">
                {initialData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-2">
                        <CircleDot size={24} className="opacity-20" />
                        <span className="text-xs">No active issues found.</span>
                    </div>
                ) : (
                    initialData.map((item) => (
                        <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/item block rounded-xl border border-white/5 bg-white/5 p-3 hover:bg-white/10 hover:border-white/10 transition-all active:scale-[0.98]"
                        >
                            <div className="flex items-start gap-3">
                                <div className={`mt-0.5 p-1.5 rounded-full ${item.type === 'pr' ? 'bg-purple-500/10 text-purple-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                    {item.type === 'pr' ? <GitPullRequest size={14} /> : <CircleDot size={14} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm text-zinc-200 line-clamp-1 group-hover/item:text-white">{item.title}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] text-zinc-500 border border-white/5 px-1.5 py-0.5 rounded uppercase tracking-wide">
                                            {item.repo_name}
                                        </span>
                                    </div>
                                </div>
                                <ExternalLink size={12} className="text-zinc-600 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                            </div>
                        </a>
                    ))
                )}
            </div>
        </div>
    )
}
