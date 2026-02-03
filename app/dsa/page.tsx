import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Code2, Trophy } from 'lucide-react'

export const revalidate = 0

export default async function DSAPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Fetch Program with Days and Questions
    // We get the first program (assuming single active plan for now)
    const { data: programs } = await supabase
        .from('dsa_programs')
        .select(`
            id, 
            name, 
            dsa_days (
                id,
                day_number,
                topic,
                dsa_questions (
                    id,
                    title,
                    difficulty,
                    leetcode_url,
                    status:question_status(status)
                )
            )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)

    const program = programs?.[0]
    const days = program?.dsa_days?.sort((a, b) => a.day_number - b.day_number) || []

    return (
        <main className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto space-y-8 relative font-sans text-zinc-100">
            {/* Background */}
            <div className="fixed top-[20%] right-[10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none -z-10" />

            <header className="flex items-center gap-4 relative z-10">
                <Link href="/" className="p-2 rounded-full hover:bg-white/5 transition-colors text-zinc-400 hover:text-white">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Trophy className="text-yellow-500" />
                        {program?.name || 'DSA Plan'}
                    </h1>
                    <p className="text-zinc-500 text-sm">Track your 30-day coding journey</p>
                </div>
            </header>

            {!program ? (
                <div className="text-center py-20 text-zinc-500 glass-card rounded-2xl">
                    <p>No active DSA plan found.</p>
                    <p className="text-xs mt-2">Please run the SQL seed script to get started.</p>
                </div>
            ) : (
                <div className="space-y-4 relative z-10">
                    {days.map((day) => (
                        <div key={day.id} className="glass-card p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                            <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 text-sm font-bold border border-blue-500/10">
                                        {day.day_number}
                                    </span>
                                    <h3 className="text-lg font-medium text-zinc-200">{day.topic}</h3>
                                </div>
                            </div>

                            {day.dsa_questions && day.dsa_questions.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-0 md:pl-11">
                                    {day.dsa_questions.map((q: any) => (
                                        <a
                                            key={q.id}
                                            href={q.leetcode_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/50 hover:bg-zinc-800 transition-colors border border-zinc-800 group"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Code2 size={16} className="text-zinc-500 group-hover:text-blue-400 transition-colors" />
                                                <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">{q.title}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold 
                                                    ${q.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400' :
                                                        q.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                                                            'bg-red-500/10 text-red-400'}`}>
                                                    {q.difficulty}
                                                </span>
                                                <ExternalLink size={14} className="text-zinc-600 group-hover:text-zinc-400" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-zinc-600 pl-11 italic">No specific questions linked.</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </main>
    )
}
