import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LectureCard from '@/components/LectureCard'
import AttendanceStats from '@/components/AttendanceStats'
import GitHubWidget from '@/components/GitHubWidget'
import DSADashboard from '@/components/DSADashboard'
import SyncButton from '@/components/SyncButton' // New Import
import AddTask from '@/components/AddTask'       // New Import
import { Calendar, CheckSquare, Sparkles } from 'lucide-react'

import ToDoItem from '@/components/ToDoItem' // New Import

// Types
interface Lecture {
    id: number
    lecture_date: string
    start_time: string
    end_time: string
    status: 'scheduled' | 'attended' | 'absent' | 'postponed'
    subject: { name: string }
    notes: { what_happened: string, what_to_do_later: string }[] | null
}

interface GitHubItem {
    id: number
    issue_id: string | null
    pr_id: string | null
    title: string
    status: string
    type: 'issue' | 'pr'
    url: string
    repo_name: string
    last_synced: string
}

interface ToDo {
    id: number
    title: string
    status: 'pending' | 'completed'
}

export const revalidate = 0 // Disable cache

export default async function Home() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Fix: Adjust for IST (UTC+5:30) to get correct "Today"
    // Vercel/Node is UTC. 
    const istOffset = 5.5 * 60 * 60 * 1000;
    const todayDate = new Date(Date.now() + istOffset);
    const today = todayDate.toISOString().split('T')[0];

    console.log('[Dashboard] Querying Schedule for:', today);

    // Get time of day for greeting
    const hour = todayDate.getHours()
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening'

    // Parallel Data Fetching
    const [lecturesRes, attendanceRes, githubRes, todosRes] = await Promise.all([
        supabase
            .from('lectures')
            .select('*, subject:subjects(name), notes:lecture_notes(*)')
            .eq('lecture_date', today)
            .order('start_time'),
        supabase
            .from('lectures')
            .select('status')
            .lte('lecture_date', today), // Changed: Filter by date <= today
        supabase.from('github_sync').select('*').limit(10).order('last_synced', { ascending: false }),
        supabase.from('todos').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(5)
    ])

    const lectures: Lecture[] = (lecturesRes.data as any) || []
    const allLectures: { status: string }[] = attendanceRes.data || []
    const githubData: GitHubItem[] = (githubRes.data as any) || []
    const todos: ToDo[] = (todosRes.data as any) || []

    return (
        <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-8 relative">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
                <div>
                    <div className="flex items-center gap-2 text-zinc-400 text-sm mb-1 uppercase tracking-widest font-medium">
                        <Sparkles size={14} className="text-emerald-400" />
                        <span>Personal Tracker</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
                        {greeting}, User.
                    </h1>
                    <p className="text-zinc-500 mt-1">Here is your daily briefing.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/timetable" className="glass px-4 py-2 rounded-full text-sm font-medium hover:bg-white/5 transition-colors text-zinc-300 hover:text-white flex items-center gap-2">
                        <Calendar size={14} />
                        View Timetable
                    </Link>
                    <SyncButton />
                </div>
            </header>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-10">

                {/* Left Column: Academic (8 cols) */}
                <div className="md:col-span-8 space-y-6">

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <AttendanceStats lectures={allLectures} />
                        <DSADashboard />
                    </div>

                    {/* Today's Schedule */}
                    <section>
                        <div className="flex items-center gap-3 mb-4">
                            <Calendar className="text-zinc-500" size={20} />
                            <div className="flex items-baseline gap-2">
                                <h2 className="text-xl font-semibold">Today's Schedule</h2>
                                <span className="text-sm text-zinc-500 font-normal">({new Date(today).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })})</span>
                            </div>
                            <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">{lectures.length} Classes</span>
                        </div>

                        {lectures.length > 0 ? (
                            <div className="space-y-3">
                                {lectures.map((lecture) => (
                                    <LectureCard key={lecture.id} lecture={lecture} />
                                ))}
                            </div>
                        ) : (
                            <div className="glass-card p-10 rounded-2xl flex flex-col items-center justify-center text-zinc-500 space-y-3 border-dashed">
                                <Calendar size={32} className="opacity-20" />
                                <p>No lectures scheduled for today ({today}).</p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Right Column: Developer & Tasks (4 cols) */}
                <div className="md:col-span-4 space-y-6">

                    {/* GitHub Widget */}
                    <section className="h-[320px]">
                        <GitHubWidget initialData={githubData} />
                    </section>

                    {/* Quick Tasks */}
                    <section className="glass-card rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Pending Tasks</h3>
                            <CheckSquare size={16} className="text-zinc-500" />
                        </div>

                        <div className="space-y-3">
                            {todos.length > 0 ? (
                                todos.map(todo => (
                                    <ToDoItem key={todo.id} todo={todo} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-zinc-600 text-xs">
                                    No pending tasks.
                                </div>
                            )}
                            <AddTask />
                        </div>
                    </section>
                </div>
            </div>

            {/* Background Blobs */}
            <div className="fixed -top-[20%] -left-[10%] w-[50%] h-[50%] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none -z-10" />
            <div className="fixed top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-900/10 blur-[100px] rounded-full pointer-events-none -z-10" />
        </main>
    )
}
