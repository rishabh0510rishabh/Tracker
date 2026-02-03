'use client'

import { toggleTask, deleteTask } from '@/app/actions'
import { Check, Trash2 } from 'lucide-react'
import { startTransition } from 'react'

interface ToDo {
    id: number
    title: string
    status: 'pending' | 'completed'
}

export default function ToDoItem({ todo }: { todo: ToDo }) {
    return (
        <div className={`flex items-center justify-between p-3 rounded-xl border transition-all group
            ${todo.status === 'completed'
                ? 'bg-zinc-900/50 border-zinc-800 opacity-60'
                : 'bg-white/5 border-white/5 hover:bg-white/10'
            }`}>

            <div className="flex items-center gap-3">
                <button
                    onClick={() => startTransition(() => toggleTask(todo.id, todo.status))}
                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors
                        ${todo.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-zinc-600 hover:border-zinc-500'
                        }`}
                >
                    {todo.status === 'completed' && <Check size={12} strokeWidth={3} />}
                </button>
                <span className={`text-sm transition-all ${todo.status === 'completed' ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}>
                    {todo.title}
                </span>
            </div>

            <button
                onClick={() => startTransition(() => deleteTask(todo.id))}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 hover:text-red-400 text-zinc-600 rounded-lg transition-all"
            >
                <Trash2 size={14} />
            </button>
        </div>
    )
}
