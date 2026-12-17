import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import AuthLayout from '@/Layouts/AuthLayout';
import Button from '@/Components/Shared/Button';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const fillDemoCredentials = () => {
        setData({
            login: 'superadmin',
            password: 'password123',
            remember: true,
        });
    };

    return (
        <>
            <Head title="Sign In" />
            <AuthLayout
                title="Sign in to your account"
                subtitle="Enter your credentials to continue to the dashboard."
            >
                <form onSubmit={handleSubmit} className="space-y-4">
              
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Username or Email
                        </label>
                        <div className="relative group">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors">
                                <Mail className="w-4 h-4" />
                            </div>
                            <input
                                type="text"
                                value={data.login}
                                onChange={(e) => setData('login', e.target.value)}
                                className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 transition-all duration-200 focus:outline-none focus:ring-2 ${
                                    errors.login
                                        ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500'
                                        : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-primary-500 hover:border-gray-300 dark:hover:border-slate-600'
                                }`}
                                placeholder="Enter your username or email"
                                required
                                autoComplete="username"
                            />
                        </div>
                        {errors.login && (
                            <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                                <span className="w-1 h-1 rounded-full bg-red-500"></span>
                                {errors.login}
                            </p>
                        )}
                    </div>

         
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Password
                            </label>
                            <Link
                                href="#"
                                className="text-xs font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative group">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors">
                                <Lock className="w-4 h-4" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className={`w-full pl-10 pr-11 py-3 border rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 transition-all duration-200 focus:outline-none focus:ring-2 ${
                                    errors.password
                                        ? 'border-red-300 dark:border-red-700 focus:ring-red-500 focus:border-red-500'
                                        : 'border-gray-200 dark:border-slate-700 focus:ring-primary-500 focus:border-primary-500 hover:border-gray-300 dark:hover:border-slate-600'
                                }`}
                                placeholder="Enter your password"
                                required
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                                <span className="w-1 h-1 rounded-full bg-red-500"></span>
                                {errors.password}
                            </p>
                        )}
                    </div>

           
                    <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2.5 cursor-pointer group">
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="peer sr-only"
                                />
                                <div className="w-4 h-4 rounded border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 peer-checked:bg-primary-600 peer-checked:border-primary-600 transition-all"></div>
                                <svg className="absolute top-0.5 left-0.5 w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors select-none">
                                Keep me signed in
                            </span>
                        </label>
                    </div>

     
                    <Button
                        type="submit"
                        isLoading={processing}
                        disabled={processing}
                        className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 focus:ring-primary-500 py-3 text-base font-semibold shadow-lg shadow-primary-600/20 hover:shadow-primary-600/30 transition-all rounded-xl text-white flex items-center justify-center gap-2 group"
                    >
                        {processing ? (
                            <>
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                </svg>
                                Signing in...
                            </>
                        ) : (
                            <>
                                Sign In to Dashboard
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </Button>

               
                    <div className="relative py-2">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-slate-700"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-3 bg-gray-50 dark:bg-slate-950 text-xs text-gray-500 dark:text-gray-400">
                                Quick Access
                            </span>
                        </div>
                    </div>

                  
                    <button
                        type="button"
                        onClick={fillDemoCredentials}
                        className="w-full flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-medium text-primary-700 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/10 border border-primary-200 dark:border-primary-800/50 rounded-xl hover:bg-primary-100 dark:hover:bg-primary-900/20 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-200 group"
                    >
                        <div className="p-1 rounded-lg bg-primary-100 dark:bg-primary-900/30 group-hover:scale-110 transition-transform">
                            <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <span>Fill Demo Credentials</span>
                        <span className="text-[10px] text-primary-600/70 dark:text-primary-500/70 ml-1 font-mono">
                            superadmin / password123
                        </span>
                    </button>
                </form>
            </AuthLayout>
        </>
    );
}