'use client'

import { signup } from '@/app/login/actions'
import { UserPlus } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, Suspense } from 'react'
import { toast } from 'sonner'

function SignupContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const error = searchParams.get('error')

    useEffect(() => {
        if (error) {
            toast.error('Signup Failed', { description: error })
            router.replace('/signup')
        }
    }, [error, router])

    return (
        <div className="w-full max-w-sm space-y-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-2xl backdrop-blur-xl relative z-10">
            <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 text-blue-500 ring-1 ring-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                    <UserPlus className="h-8 w-8" />
                </div>
                <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
                    Create Account
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                    Start tracking your progress today
                </p>
            </div>

            <form className="mt-8 space-y-6">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="email-address" className="sr-only">Email address</label>
                        <input
                            id="email-address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            className="relative block w-full rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3.5 text-zinc-300 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-all"
                            placeholder="Email address"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="sr-only">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className="relative block w-full rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3.5 text-zinc-300 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-all"
                            placeholder="Password"
                        />
                    </div>
                    <div>
                        <label htmlFor="confirm-password" className="sr-only">Confirm Password</label>
                        <input
                            id="confirm-password"
                            name="confirmPassword"
                            type="password"
                            required
                            className="relative block w-full rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3.5 text-zinc-300 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-all"
                            placeholder="Confirm Password"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <button
                        formAction={signup}
                        className="group relative flex w-full justify-center rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white transition-all hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
                    >
                        Sign Up
                    </button>
                </div>

                <div className="text-center text-sm">
                    <span className="text-zinc-500">Already have an account? </span>
                    <Link href="/login" className="font-medium text-blue-500 hover:text-blue-400 transition-colors">
                        Log in
                    </Link>
                </div>
            </form>
        </div>
    )
}

export default function SignupPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090b] p-4 font-sans text-zinc-100">
            <div className="fixed top-[20%] right-[10%] w-[50%] h-[50%] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />
            <Suspense fallback={<div>Loading...</div>}>
                <SignupContent />
            </Suspense>
        </div>
    )
}
