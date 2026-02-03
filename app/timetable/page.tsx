import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar } from 'lucide-react'
import LectureCard from '@/components/LectureCard'

interface Lecture {
    id: number
    lecture_date: string
    start_time: string
    end_time: string
    status: 'scheduled' | 'attended' | 'absent' | 'postponed'
    subject: { name: string }
    notes: { what_happened: string, what_to_do_later: string }[] | null
    day_of_week: string
}

export const revalidate = 0

export default async function TimetablePage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Fetch all lectures
    // We can order by date
    const { data: lectures } = await supabase
        .from('lectures')
        .select('*, subject:subjects(name), notes:lecture_notes(*)')
        .gte('lecture_date', new Date().toISOString().split('T')[0]) // Upcoming
        .order('lecture_date', { ascending: true })
        .order('start_time', { ascending: true })
        .limit(50)

    const groupedLectures = (lectures as any[])?.reduce((acc: any, lecture) => {
        const date = lecture.lecture_date
        if (!acc[date]) acc[date] = []
        acc[date].push(lecture)
        return acc
    }, {}) || {}

    return (
        <main className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto space-y-8 relative font-sans text-zinc-100">
            {/* Background */}
            <div className="fixed -top-[20%] -left-[10%] w-[50%] h-[50%] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none -z-10" />

            <header className="flex items-center gap-4 relative z-10">
                <Link href="/" className="p-2 rounded-full hover:bg-white/5 transition-colors text-zinc-400 hover:text-white">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Calendar className="text-purple-400" />
                        Full Timetable
                    </h1>
                    <p className="text-zinc-500 text-sm">Upcoming lectures and classes</p>
                </div>
            </header>

            <div className="space-y-8 relative z-10">
                {Object.keys(groupedLectures).length === 0 ? (
                    <div className="text-center py-20 text-zinc-500">
                        No upcoming lectures found.
                    </div>
                ) : (
                    Object.keys(groupedLectures).map((date) => (
                        <div key={date} className="space-y-4">
                            <h3 className="sticky top-4 z-20 bg-[#09090b]/80 backdrop-blur-md py-2 px-4 rounded-lg inline-block text-sm font-semibold text-zinc-300 border border-zinc-800">
                                {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                {groupedLectures[date].map((lecture: any) => (
                                    <LectureCard key={lecture.id} lecture={lecture} />
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </main>
    )
}
