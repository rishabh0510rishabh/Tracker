'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addTask(formData: FormData) {
    const title = formData.get('title') as string
    if (!title) return

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    await supabase.from('todos').insert({
        title,
        status: 'pending',
        user_id: user.id
    })

    revalidatePath('/')
}

export async function toggleTask(id: number, currentStatus: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending'

    await supabase.from('todos').update({ status: newStatus }).eq('id', id).eq('user_id', user.id)
    revalidatePath('/')
}

export async function deleteTask(id: number) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('todos').delete().eq('id', id).eq('user_id', user.id)
    revalidatePath('/')
}
