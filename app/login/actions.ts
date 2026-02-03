'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return redirect('/login?error=Authentication failed. Check credentials.')
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const confirmPassword = formData.get('confirmPassword') as string

    if (password !== confirmPassword) {
        return redirect('/signup?error=Passwords do not match')
    }

    if (password.length < 6) {
        return redirect('/signup?error=Password must be at least 6 characters')
    }

    const { error } = await supabase.auth.signUp({
        email,
        password,
    })

    if (error) {
        return redirect(`/signup?error=${encodeURIComponent(error.message)}`)
    }

    // Success
    // NOTE: Supabase default is "Confirm Email". If so, user is NOT logged in yet.
    // We should redirect to Login with a success message instructing them to check email.
    return redirect('/login?message=Account created! Please check your email to verify.')
}
