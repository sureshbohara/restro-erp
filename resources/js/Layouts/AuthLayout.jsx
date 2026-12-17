import { Package, ShieldCheck, BarChart3, Globe, Zap, TrendingUp } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
    const features = [
        {
            icon: Zap,
            title: 'Lightning Fast POS',
            desc: 'Process orders in under 3 seconds',
        },
        {
            icon: BarChart3,
            title: 'Real-time Analytics',
            desc: 'Track sales, inventory & staff live',
        },
        {
            icon: ShieldCheck,
            title: 'Bank-grade Security',
            desc: 'End-to-end encrypted transactions',
        },
        {
            icon: TrendingUp,
            title: 'Smart Insights',
            desc: 'AI-powered business recommendations',
        },
    ];



    return (
        <div className="min-h-screen flex bg-white dark:bg-slate-950">
      
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 overflow-hidden">
        
                <div className="absolute inset-0">
                    <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary-500/20 rounded-full blur-[120px] animate-pulse"></div>
                    <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px]"></div>
                </div>

            
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                        backgroundSize: '40px 40px',
                    }}
                ></div>

                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
                
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="p-2.5 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl shadow-lg shadow-primary-500/30">
                                <Package className="w-7 h-7 text-white" />
                            </div>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-950 animate-pulse"></div>
                        </div>
                        <div>
                            <span className="text-2xl font-bold tracking-tight">
                                Restro Nepal
                            </span>
                            <span className="block text-[10px] font-semibold text-primary-400 uppercase tracking-widest">
                                Enterprise POS
                            </span>
                        </div>
                    </div>

          
                    <div className="space-y-8 max-w-lg">
                        <div className="space-y-4 mt-5">
                            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight">
                                Run your restaurant
                                <span className="block bg-gradient-to-r from-primary-400 via-primary-300 to-blue-400 bg-clip-text text-transparent">
                                    like never before.
                                </span>
                            </h1>
                            <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                                The all-in-one platform for orders, inventory, staff, and analytics. Built for Nepali restaurants.
                            </p>
                        </div>

            
                        <div className="grid grid-cols-2 gap-3">
                            {features.map((feature, idx) => {
                                const Icon = feature.icon;
                                return (
                                    <div
                                        key={idx}
                                        className="group p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm hover:bg-white/[0.06] hover:border-primary-500/30 transition-all duration-300"
                                    >
                                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500/20 to-primary-500/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <Icon className="w-4 h-4 text-primary-400" />
                                        </div>
                                        <h3 className="text-sm font-semibold text-white mb-1">
                                            {feature.title}
                                        </h3>
                                        <p className="text-xs text-slate-400 leading-relaxed">
                                            {feature.desc}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                 
                   
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 bg-gray-50 dark:bg-slate-950 relative overflow-hidden">
               
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/5 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                <div className="relative z-10 w-full max-w-md space-y-8">
                   
                    <div className="lg:hidden flex items-center gap-3 mb-4 justify-center">
                        <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg shadow-primary-500/30">
                            <Package className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <span className="text-xl font-bold text-gray-900 dark:text-white">
                                Restro Nepal
                            </span>
                            <span className="block text-[9px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
                                Enterprise POS
                            </span>
                        </div>
                    </div>

                   
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            {title || 'Welcome back'}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {subtitle || 'Enter your credentials to access your workspace.'}
                        </p>
                    </div>

                  
                    {children}

             
                  
                </div>
            </div>
        </div>
    );
}