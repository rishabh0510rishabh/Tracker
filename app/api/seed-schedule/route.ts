import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Get Subjects
    const { data: subjects } = await supabase.from('subjects').select('*')
    if (!subjects || subjects.length === 0) {
        return NextResponse.json({ error: 'No subjects found. Please create subjects first.' }, { status: 400 })
    }

    // 2. Delete all lectures for this user
    await supabase.from('lectures').delete().eq('user_id', user.id)

    // 3. Generate Schedule
    // Start Date: Feb 2, 2026 (Monday)
    const startDate = new Date('2026-02-02')
    const endDate = new Date('2026-05-01') // Generate for ~3 months

    // Standard Timeslots (6 lectures/day)
    const timeSlots = [
        { start: '09:00:00', end: '10:00:00' },
        { start: '10:00:00', end: '11:00:00' },
        { start: '11:00:00', end: '12:00:00' },
        { start: '13:00:00', end: '14:00:00' },
        { start: '14:00:00', end: '15:00:00' },
        { start: '15:00:00', end: '16:00:00' },
    ]

    const lecturesPayload = []

    let currentDate = new Date(startDate)
    // IMPORTANT: Reset time to midnight to avoid issues with daylight saving or accumulation
    currentDate.setHours(0, 0, 0, 0)

    while (currentDate <= endDate) {
        const day = currentDate.getDay() // 0 = Sun, 6 = Sat

        // Skip Sat (6) and Sun (0)
        if (day !== 0 && day !== 6) {
            // Local date string YYYY-MM-DD
            // Using logic to respect local time but format simply (assuming consistent usage)
            // Or simpler: manually format
            const year = currentDate.getFullYear()
            const month = String(currentDate.getMonth() + 1).padStart(2, '0')
            const dateVal = String(currentDate.getDate()).padStart(2, '0')
            const dateStr = `${year}-${month}-${dateVal}`

            // Generate 6 lectures per day
            for (let i = 0; i < timeSlots.length; i++) {
                // Round-robin subjects
                const subject = subjects[i % subjects.length]
                const slot = timeSlots[i]

                let status = 'scheduled'

                // Special Rule for Feb 2nd (Monday)
                if (dateStr === '2026-02-02') {
                    // "marked atttendence for 2nd,3rd,4th,5th lecture on 2nd feb and other as absent"
                    // Indexes: 0 (1st), 1 (2nd), 2 (3rd), 3 (4th), 4 (5th), 5 (6th)
                    // Users says: 2nd, 3rd, 4th, 5th lecture.
                    // This maps to indices 1, 2, 3, 4.
                    if (i === 1 || i === 2 || i === 3 || i === 4) {
                        status = 'attended'
                    } else {
                        status = 'absent'
                    }
                }

                lecturesPayload.push({
                    user_id: user.id,
                    subject_id: subject.id,
                    lecture_date: dateStr,
                    start_time: slot.start,
                    end_time: slot.end,
                    status: status
                })
            }
        }

        // Next day
        currentDate.setDate(currentDate.getDate() + 1)
    }

    // Insert in batches to avoid limits (Supabase has request size limits)
    const BATCH_SIZE = 50
    let insertedCount = 0
    for (let i = 0; i < lecturesPayload.length; i += BATCH_SIZE) {
        const batch = lecturesPayload.slice(i, i + BATCH_SIZE)
        const { error } = await supabase.from('lectures').insert(batch)
        if (error) {
            console.error('Batch Insert Error:', error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }
        insertedCount += batch.length
    }

    return NextResponse.json({
        message: `Schedule successfully generated from Feb 2, 2026.`,
        inserted: insertedCount
    })
}
