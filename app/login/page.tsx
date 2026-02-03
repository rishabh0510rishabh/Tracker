'use client'

import { login } from './actions'
import { ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, Suspense } from 'react' // Suspense required for useSearchParams
import { toast } from 'sonner'

function LoginContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const error = searchParams.get('error')
    const message = searchParams.get('message')

    useEffect(() => {
        if (error) {
            toast.error('Authentication Failed', { description: error })
            router.replace('/login')
        }
        if (message) {
            toast.success('Account Created', { description: message })
            router.replace('/login')
        }
    }, [error, message, router])

    return (
        <div className="w-full max-w-sm space-y-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-2xl backdrop-blur-xl relative z-10">
            <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <ShieldCheck className="h-8 w-8" />
                </div>
                <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
                    Welcome Back
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                    Sign in to access your dashboard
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
                            className="relative block w-full rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3.5 text-zinc-300 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all"
                            placeholder="Email address"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="sr-only">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            className="relative block w-full rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3.5 text-zinc-300 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm transition-all"
                            placeholder="Password"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <button
                        formAction={login}
                        className="group relative flex w-full justify-center rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white transition-all hover:bg-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
                    >
                        Sign in
                    </button>

                    <div className="text-center text-sm">
                        <span className="text-zinc-500">New here? </span>
                        <Link href="/signup" className="font-medium text-emerald-500 hover:text-emerald-400 transition-colors">
                            Create an account
                        </Link>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default function LoginPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090b] p-4 font-sans text-zinc-100">
            <div className="fixed -top-[20%] -left-[10%] w-[50%] h-[50%] bg-emerald-900/10 blur-[120px] rounded-full pointer-events-none" />
            <Suspense fallback={<div>Loading...</div>}>
                <LoginContent />
            </Suspense>
        </div>
    )
}
