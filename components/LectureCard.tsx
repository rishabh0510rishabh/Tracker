'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle, XCircle, Clock, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import NoteEditor from './NoteEditor'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

type Lecture = {
    id: number
    subject: { name: string }
    start_time: string
    end_time: string
    status: 'scheduled' | 'attended' | 'absent' | 'postponed'
    notes?: { what_happened: string, what_to_do_later: string }[] | null
}

export default function LectureCard({ lecture }: { lecture: Lecture }) {
    const [status, setStatus] = useState(lecture.status)
    const [expanded, setExpanded] = useState(false)
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    // Flatten notes
    const initialNotes = (lecture.notes && lecture.notes.length > 0)
        ? lecture.notes[0]
        : { what_happened: '', what_to_do_later: '' }

    const updateStatus = async (newStatus: Lecture['status']) => {
        setLoading(true)
        const oldStatus = status
        setStatus(newStatus) // Optimistic

        const { error } = await supabase
            .from('lectures')
            .update({ status: newStatus })
            .eq('id', lecture.id)

        if (error) {
            setStatus(oldStatus)
            toast.error('Update Failed', { description: 'Could not update attendance.' })
        } else {
            // Optional: toast.success('Attendance Updated') -- keeping it silent for speed is also fine, but user asked for "show error"
            if (newStatus === 'attended') toast.success('Marked as Attended')
            if (newStatus === 'absent') toast.error('Marked as Absent')
        }
        setLoading(false)
    }

    const getStatusColor = (s: string) => {
        switch (s) {
            case 'attended': return 'bg-emerald-500/10 border-emerald-500/40'
            case 'absent': return 'bg-red-500/10 border-red-500/40'
            case 'postponed': return 'bg-zinc-800/60 border-zinc-700/50'
            default: return 'bg-zinc-900/40 border-zinc-800/50'
        }
    }

    const getStatusIconColor = (s: string) => {
        switch (s) {
            case 'attended': return 'text-emerald-400'
            case 'absent': return 'text-red-400'
            case 'postponed': return 'text-zinc-400'
            default: return 'text-zinc-300'
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border backdrop-blur-md transition-all duration-300 overflow-hidden ${getStatusColor(status)}`}
        >
            <div className="flex items-center justify-between p-4 relative">

                <div onClick={() => setExpanded(!expanded)} className="cursor-pointer flex-1 group">
                    <h3 className={`font-semibold select-none transition-colors ${getStatusIconColor(status)}`}>
                        {lecture.subject.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs mt-1 text-zinc-500 group-hover:text-zinc-300 transition-colors">
                        <Clock size={12} />
                        <span>{lecture.start_time.slice(0, 5)} - {lecture.end_time.slice(0, 5)}</span>
                    </div>
                </div>

                <div className="flex gap-2 items-center">
                    {status !== 'attended' && (
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateStatus('attended')}
                            className="p-2 rounded-full hover:bg-emerald-500/20 text-emerald-500/50 hover:text-emerald-400 transition-colors"
                            title="Mark Attended"
                        >
                            <CheckCircle size={20} />
                        </motion.button>
                    )}

                    {status !== 'absent' && (
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateStatus('absent')}
                            className="p-2 rounded-full hover:bg-red-500/20 text-red-500/50 hover:text-red-400 transition-colors"
                            title="Mark Absent"
                        >
                            <XCircle size={20} />
                        </motion.button>
                    )}

                    {status !== 'postponed' && (
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateStatus('postponed')}
                            className="p-2 rounded-full hover:bg-zinc-700/50 text-zinc-500 hover:text-zinc-400 transition-colors"
                        >
                            <AlertCircle size={20} />
                        </motion.button>
                    )}

                    <motion.button
                        animate={{ rotate: expanded ? 180 : 0 }}
                        onClick={() => setExpanded(!expanded)}
                        className="p-2 ml-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                        <ChevronDown size={16} />
                    </motion.button>
                </div>
            </div>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/5 bg-black/20"
                    >
                        <div className="p-4">
                            <NoteEditor lectureId={lecture.id} initialNotes={initialNotes} />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
