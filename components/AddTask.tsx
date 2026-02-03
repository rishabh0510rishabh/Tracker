'use client'

import { addTask } from '@/app/actions'
import { Plus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

export default function AddTask() {
    const [isAdding, setIsAdding] = useState(false)
    const formRef = useRef<HTMLFormElement>(null)

    const handleSubmit = async (formData: FormData) => {
        const title = formData.get('title')
        if (!title) return

        setIsAdding(false)
        toast.promise(addTask(formData), {
            loading: 'Adding task...',
            success: 'Task added',
            error: 'Failed to add task'
        })
    }

    if (isAdding) {
        return (
            <form action={handleSubmit} ref={formRef} className="flex flex-col gap-2 p-3 rounded-xl bg-white/5 border border-white/10 animate-in fade-in zoom-in-95 duration-200">
                <input
                    name="title"
                    autoFocus
                    placeholder="Task title..."
                    className="bg-transparent border-none focus:ring-0 p-0 text-sm text-white placeholder-zinc-500"
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') setIsAdding(false)
                    }}
                />
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="p-1 hover:bg-white/10 rounded"
                    >
                        <X size={14} className="text-zinc-500" />
                    </button>
                    <button
                        type="submit"
                        className="p-1 px-2 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 rounded text-xs font-medium"
                    >
                        Add
                    </button>
                </div>
            </form>
        )
    }

    return (
        <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 text-xs text-zinc-500 hover:text-white border border-dashed border-zinc-700/50 rounded-lg hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
        >
            <Plus size={14} />
            Add New Task
        </button>
    )
}
