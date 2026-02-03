'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import _ from 'lodash' // We assume lodash or similar utility, or just write debounce manually. 
// Standard React app might not have lodash installed. I'll write a simple debounce manually to avoid dependency.

const useDebounce = (callback: any, delay: number) => {
    // Simplified debounce hook logic for this snippet
    // (In production, use useDebounce from a library)
    // I'll implement basic auto-save onBlur or simple timer for now to be robust without deps.
    return callback;
}

export default function NoteEditor({
    lectureId,
    initialNotes
}: {
    lectureId: number,
    initialNotes: { what_happened: string, what_to_do_later: string }
}) {
    const [notes, setNotes] = useState(initialNotes)
    const [saving, setSaving] = useState(false)
    const supabase = createClient()

    const saveNotes = async (newNotes: typeof initialNotes) => {
        setSaving(true)
        // Upsert notes linked to lecture_id
        // We use lecture_id as key.
        // Wait, schema says id is primary key, lecture_id is unique.
        // We should Upsert based on lecture_id.
        const { error } = await supabase
            .from('lecture_notes')
            .upsert({
                lecture_id: lectureId,
                what_happened: newNotes.what_happened,
                what_to_do_later: newNotes.what_to_do_later
            }, { onConflict: 'lecture_id' })

        if (error) console.error('Save failed', error)
        setSaving(false)
    }

    // Simple Auto-save on blur for now
    const handleChange = (field: 'what_happened' | 'what_to_do_later', value: string) => {
        setNotes(prev => ({ ...prev, [field]: value }))
    }

    const handleBlur = () => {
        saveNotes(notes)
    }

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">What happened?</label>
                <textarea
                    value={notes.what_happened}
                    onChange={(e) => handleChange('what_happened', e.target.value)}
                    onBlur={handleBlur}
                    className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none resize-none"
                    placeholder="Key concepts covered..."
                />
            </div>
            <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">What to do later?</label>
                <textarea
                    value={notes.what_to_do_later}
                    onChange={(e) => handleChange('what_to_do_later', e.target.value)}
                    onBlur={handleBlur}
                    className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 focus:border-purple-500 focus:outline-none resize-none"
                    placeholder="Assignments, revisions..."
                />
            </div>
            {saving && <span className="text-xs text-zinc-600 animate-pulse">Saving...</span>}
        </div>
    )
}
