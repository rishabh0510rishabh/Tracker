'use client'

import { Code2, Calculator, Trophy, Flame } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function DSADashboard() {
    const [stats, setStats] = useState({ currentDay: 0, totalDays: 30, solved: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            // Hardcoded Start Date: Feb 1, 2026
            const startDate = new Date('2026-02-01')
            const today = new Date()

            // Calculate Day Number (1-based)
            const diffTime = Math.abs(today.getTime() - startDate.getTime())
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            const currentDay = diffDays > 30 ? 30 : diffDays // Cap at 30

            // Fetch progress from DB (optional: implement actual count later)
            // For now, assume simple day tracking

            setStats({
                currentDay,
                totalDays: 30,
                solved: 0 // Placeholder until we link questions
            })
            setLoading(false)
        }

        fetchStats()
    }, [])

    if (loading) return <div className="glass-card h-40 animate-pulse rounded-2xl" />

    const progress = (stats.currentDay / stats.totalDays) * 100

    return (
        <Link href="/dsa" className="block h-full">
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden group h-full transition-transform hover:scale-[1.01] active:scale-[0.99]">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 blur-[60px] rounded-full pointer-events-none" />

                <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">DSA Challenge</h3>
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">Day {stats.currentDay}</span>
                    </div>
                    <Code2 size={18} className="text-blue-400" />
                </div>

                <div className="mt-6 relative z-10">
                    <div className="flex items-end justify-between mb-2">
                        <div>
                            <h4 className="text-2xl font-bold text-white">30 Days of DSA</h4>
                            <p className="text-xs text-zinc-500">Syntax Error Bootcamp</p>
                        </div>
                        <div className="text-right">
                            <div className="text-xl font-bold text-blue-400">{Math.round(progress)}%</div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden mb-4">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-blue-500 rounded-full"
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex items-center gap-2 text-xs text-zinc-400 bg-white/5 px-3 py-1.5 rounded-lg">
                            <Flame size={14} className="text-orange-500" />
                            <span>{stats.currentDay} Day Streak</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-400 bg-white/5 px-3 py-1.5 rounded-lg">
                            <Trophy size={14} className="text-yellow-500" />
                            <span>Topic: Arrays</span>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    )
}
