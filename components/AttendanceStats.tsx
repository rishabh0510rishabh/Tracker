'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'

export default function AttendanceStats({
    lectures
}: {
    lectures: { status: string }[]
}) {
    const attended = lectures.filter(l => l.status === 'attended').length
    const postponed = lectures.filter(l => l.status === 'postponed').length
    const total = lectures.length

    const effectiveTotal = total - postponed
    const percentage = effectiveTotal > 0
        ? Math.round((attended / effectiveTotal) * 100)
        : 100

    const isLow = percentage < 75
    const isCritical = percentage < 60

    return (
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
            {/* Glow Effect */}
            <div className={`absolute -right-6 -top-6 w-32 h-32 blur-[60px] rounded-full pointer-events-none ${isCritical ? 'bg-red-500/20' : 'bg-emerald-500/20'}`} />

            <div className="flex justify-between items-start relative z-10">
                <div>
                    <h3 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Attendance</h3>
                    <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-4xl font-bold tracking-tight text-white">{percentage}%</span>
                        <span className="text-zinc-500 text-sm font-medium">overall</span>
                    </div>
                </div>

                <div className={`p-2 rounded-lg ${isCritical ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    {isCritical ? <AlertTriangle size={20} /> : <TrendingUp size={20} />}
                </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 relative z-10">
                {/* Progress Bar */}
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full rounded-full ${isCritical ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    />
                </div>

                <div className="flex justify-between text-xs text-zinc-500 mt-1 font-medium">
                    <span>{attended} Attended</span>
                    <span>{effectiveTotal - attended} Absent</span>
                </div>

                {isCritical && (
                    <div className="mt-2 text-xs text-red-400 flex items-center gap-1.5 bg-red-500/10 p-2 rounded-lg border border-red-500/10">
                        <AlertTriangle size={12} />
                        <span>Attendance Warning: Below 60%</span>
                    </div>
                )}
            </div>
        </div>
    )
}
