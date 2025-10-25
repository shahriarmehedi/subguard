import React from 'react';
import {
    Home, CreditCard, BellRing, Bot, FileChartColumn, Users, Plug,
    MessageCircleQuestion, Settings, LogOut, Bell, CalendarDays, Plus,
    Search, ChevronLeft, Menu, Grid2x2Check, Wallet, Calendar,
    CircleDollarSign, TrendingUp, TrendingDown, CheckCircle2
} from 'lucide-react';

export const DashboardDemo: React.FC = () => {
    return (
        <section
            id="dashboard-demo"
            className="sm:px-6 lg:px-8 max-w-7xl mr-auto ml-auto pt-16 pr-4 pb-16 pl-4"
        >
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <h2 className="md:text-4xl text-3xl font-semibold tracking-tight">
                        Your command center for subscription control
                    </h2>
                    <p className="text-sm text-neutral-600 mt-2">
                        See every subscription, renewal, and saving opportunity in one unified dashboard:
                    </p>
                </div>
                <div className="inline-flex gap-2 bg-white border-neutral-200 border rounded-full pt-1 pr-3 pb-1 pl-3 items-center">
                    <span className="text-xs text-neutral-600">Interactive preview</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
                        <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
                            <path d="M20 2v4" /><path d="M22 4h-4" /><circle cx="4" cy="20" r="2" />
                        </svg>
                        Live charts
                    </span>
                </div>
            </div>

            <div className="overflow-hidden bg-white border-neutral-200 border rounded-2xl mt-6 shadow-sm">
                <div className="min-h-screen flex">
                    {/* Sidebar */}
                    <aside className="hidden lg:flex flex-col bg-white/90 w-72 shadow-sm backdrop-blur border-r border-zinc-200" style={{ maxHeight: '100vh', overflowY: 'hidden' }}>
                        <div className="flex items-center justify-between px-4 py-4">
                            <div className="flex gap-3 items-center">
                                <svg className="w-9 h-9" viewBox="0 0 48 48" aria-hidden="true" strokeWidth="2">
                                    <path d="M24 8 L40 36 H8 Z" fill="currentColor" className="text-neutral-900" />
                                </svg>
                                <div>
                                    <div className="leading-none text-xl font-semibold text-zinc-900 tracking-tight">Subguard</div>
                                    <div className="text-xs text-zinc-500">smart subscription agent</div>
                                </div>
                            </div>
                            <button className="p-1.5 rounded-md hover:bg-zinc-100 text-zinc-500 ring-1 ring-inset ring-zinc-200/60">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-4 pb-3">
                            <label className="relative block">
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                                <input
                                    placeholder="Search subscriptions"
                                    className="w-full h-9 pl-9 pr-3 rounded-md bg-white/90 ring-1 ring-inset ring-zinc-200/60 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                />
                            </label>
                        </div>

                        <nav className="mt-1 px-4 space-y-3">
                            <div>
                                <div className="flex items-center px-2 py-1">
                                    <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Overview & Insights</div>
                                    <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
                                </div>
                                <div className="mt-1 space-y-1 p-1.5 rounded-md ring-1 ring-inset ring-zinc-200/60 bg-white/80">
                                    <a href="#" className="group flex items-center gap-2.5 ring-1 ring-inset ring-zinc-900/10 text-white bg-zinc-900 w-full rounded-md pt-2 pr-2.5 pb-2 pl-2.5 shadow-sm">
                                        <Home className="w-4 h-4" />
                                        <span className="text-sm font-medium">Dashboard</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <CreditCard className="w-4 h-4" />
                                        <span className="text-sm font-medium">Subscriptions</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <BellRing className="w-4 h-4" />
                                        <span className="text-sm font-medium">Renewal Alerts</span>
                                    </a>
                                    <a href="#" className="group flex items-center gap-2.5 hover:bg-zinc-100 hover:text-zinc-900 text-zinc-700 w-full rounded-md pt-2 pr-2.5 pb-2 pl-2.5">
                                        <Bot className="w-4 h-4" />
                                        <span className="text-sm font-medium">AI Insights</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <FileChartColumn className="w-4 h-4" />
                                        <span className="text-sm font-medium">Reports</span>
                                    </a>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center px-2 py-1">
                                    <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Administration</div>
                                    <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
                                </div>
                                <div className="mt-1 space-y-1 p-1.5 rounded-md ring-1 ring-inset ring-zinc-200/60 bg-white/80">
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <Users className="w-4 h-4" />
                                        <span className="text-sm font-medium">Team</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <Plug className="w-4 h-4" />
                                        <span className="text-sm font-medium">Integrations</span>
                                    </a>
                                </div>
                            </div>

                            <div className="absolute left-4 right-4 bottom-4 z-10">
                                <div className="flex pt-1 pr-2 pb-1 pl-2 items-center">
                                    <div className="text-[10px] tracking-wide font-medium text-zinc-500 uppercase">Others</div>
                                    <div className="h-px bg-zinc-200 ml-2 flex-1"></div>
                                </div>
                                <div className="ring-inset bg-white/80 ring-zinc-200/60 ring-1 rounded-md mt-1 pt-1.5 pr-1.5 pb-1.5 pl-1.5 space-y-1">
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <MessageCircleQuestion className="w-4 h-4" />
                                        <span className="text-sm font-medium">Get Help</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <Settings className="w-4 h-4" />
                                        <span className="text-sm font-medium">Settings</span>
                                    </a>
                                    <a href="#" className="group flex w-full items-center gap-2.5 px-2.5 py-2 rounded-md text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
                                        <LogOut className="w-4 h-4" />
                                        <span className="text-sm font-medium">Logout</span>
                                    </a>
                                </div>
                            </div>
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 min-w-0">
                        {/* Topbar */}
                        <header className="sticky top-0 z-20 border-zinc-200 border-b">
                            <div className="flex bg-white/90 max-w-7xl mr-auto ml-auto pt-2 pr-4 pb-2 pl-4 shadow-sm backdrop-blur items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <button className="lg:hidden h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-white ring-1 ring-inset ring-zinc-200/60">
                                        <Menu className="w-4 h-4" />
                                    </button>
                                    <h1 className="md:text-xl leading-none text-lg font-semibold text-zinc-900 tracking-tight">Dashboard</h1>
                                </div>
                                <div className="flex gap-3 items-center">
                                    <button className="hidden sm:inline-flex items-center gap-2 h-8 px-3 text-sm rounded-md text-white bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-600/90 hover:to-violet-600/90 shadow-sm">
                                        <Plus className="w-4 h-4" />
                                        Add Subscription
                                    </button>
                                    <div className="hidden sm:block w-px bg-zinc-200 h-5"></div>
                                    <button className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-zinc-100 relative">
                                        <Bell className="w-4 h-4 text-zinc-700" />
                                        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-rose-500 rounded-full"></span>
                                    </button>
                                    <span className="hidden sm:inline-flex items-center gap-2 text-sm text-zinc-700 h-8 rounded-md pr-3 pl-3 shadow-sm">
                                        <CalendarDays className="w-4 h-4" />
                                        <span className="font-medium tracking-tight text-xs">Thursday, October 2</span>
                                    </span>
                                    <img
                                        src="https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=64&q=80"
                                        alt="Alex"
                                        className="ring-inset ring-zinc-200/60 ring-1 w-8 h-8 object-cover rounded-full"
                                    />
                                    <div className="leading-tight hidden sm:block">
                                        <div className="text-sm font-medium text-zinc-900">Alex</div>
                                        <div className="text-xs text-zinc-500">alex@company.com</div>
                                    </div>
                                </div>
                            </div>
                        </header>

                        {/* Content */}
                        <div className="sm:px-8 lg:px-10 bg-gradient-to-b from-white to-zinc-50 max-w-7xl mr-auto ml-auto pt-8 pr-4 pb-8 pl-4 shadow-lg space-y-8">
                            {/* KPI Cards */}
                            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
                                <div className="group transition hover:shadow-md bg-gradient-to-br from-white to-zinc-50 h-full ring-zinc-200/80 ring-1 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-zinc-600 font-medium">Active Subscriptions</div>
                                        <div className="h-7 w-7 p-1 rounded-lg bg-zinc-50 text-zinc-600 flex items-center justify-center ring-1 ring-inset ring-zinc-200/60">
                                            <Grid2x2Check className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    <div className="mt-2.5 text-xl tracking-tight font-semibold text-zinc-900 leading-tight tabular-nums">12</div>
                                    <div className="mt-1 text-xs text-emerald-600 inline-flex items-center gap-1">
                                        <TrendingUp className="w-3.5 h-3.5" />
                                        +2 added this month
                                    </div>
                                </div>

                                <div className="group transition hover:shadow-md bg-gradient-to-br from-white to-zinc-50 h-full ring-zinc-200/80 ring-1 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-zinc-600 font-medium">Monthly Spend</div>
                                        <div className="h-7 w-7 p-1 rounded-lg bg-zinc-50 text-zinc-600 flex items-center justify-center ring-1 ring-inset ring-zinc-200/60">
                                            <Wallet className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    <div className="mt-2.5 text-xl tracking-tight font-semibold text-zinc-900 leading-tight tabular-nums">$294</div>
                                    <div className="mt-1 text-xs text-rose-600 inline-flex items-center gap-1">
                                        <TrendingDown className="w-3.5 h-3.5" />
                                        -12% <span className="text-zinc-500">vs last month</span>
                                    </div>
                                </div>

                                <div className="group transition hover:shadow-md bg-gradient-to-br from-white to-zinc-50 h-full ring-zinc-200/80 ring-1 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-zinc-600 font-medium">Upcoming Renewals</div>
                                        <div className="h-7 w-7 p-1 rounded-lg bg-zinc-50 text-zinc-600 flex items-center justify-center ring-1 ring-inset ring-zinc-200/60">
                                            <Calendar className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    <div className="mt-2.5 text-xl tracking-tight font-semibold text-zinc-900 leading-tight tabular-nums">4</div>
                                    <div className="text-xs text-zinc-500 mt-1">Next 30 days</div>
                                </div>

                                <div className="group transition hover:shadow-md bg-gradient-to-br from-white to-zinc-50 h-full ring-1 ring-zinc-200/80 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-zinc-600 font-medium">Money Saved (30d)</div>
                                        <div className="h-7 w-7 p-1 rounded-lg bg-zinc-50 text-zinc-600 flex items-center justify-center ring-1 ring-inset ring-zinc-200/60">
                                            <CircleDollarSign className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                    <div className="mt-2.5 text-xl tracking-tight font-semibold text-zinc-900 leading-tight tabular-nums">$168</div>
                                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        AI suggestions accepted
                                    </div>
                                </div>
                            </section>

                            {/* Charts Placeholder */}
                            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                <div className="lg:col-span-2 rounded-lg bg-white/90 backdrop-blur ring-1 ring-inset ring-zinc-200/80 p-5 shadow-sm">
                                    <h3 className="text-lg font-semibold tracking-tight">Spend & Savings</h3>
                                    <p className="text-xs text-zinc-500 mt-1">Last 6 months</p>
                                    <div className="mt-4 h-56 bg-zinc-50 rounded flex items-center justify-center text-zinc-400 text-sm">
                                        Chart: Spend & Savings
                                    </div>
                                </div>
                                <div className="rounded-xl bg-white/90 backdrop-blur ring-1 ring-inset ring-zinc-200/80 p-5 shadow-sm">
                                    <h3 className="text-lg font-semibold text-zinc-900 tracking-tight">Renewals by Month</h3>
                                    <div className="mt-4 h-56 bg-zinc-50 rounded flex items-center justify-center text-zinc-400 text-sm">
                                        Chart: Renewals
                                    </div>
                                </div>
                            </section>

                            {/* Insights */}
                            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                <div className="lg:col-span-2 bg-white/90 ring-zinc-200/80 ring-1 rounded-xl p-6 shadow-sm">
                                    <h3 className="text-xl font-semibold text-zinc-900 tracking-tight pb-3 border-b border-zinc-100">AI Insights</h3>
                                    <div className="mt-3 space-y-2.5 text-sm text-zinc-600">
                                        <p>• You're paying $30 for Nimbus Pro; Switchlite offers similar features for $15. Save $180/year.</p>
                                        <p>• Adobe Creative Cloud costs $52.99/mo. Consider if you can use Figma Pro ($12/mo) instead.</p>
                                        <p>• Your Notion team plan has 2 unused seats. Downgrade to save $16/mo.</p>
                                    </div>
                                </div>
                                <div className="bg-white/90 ring-zinc-200/80 ring-1 rounded-xl p-6 shadow-sm">
                                    <h3 className="text-xl font-semibold text-zinc-900 tracking-tight pb-3 border-b border-zinc-100">Potential Duplicates</h3>
                                    <div className="mt-3 text-sm text-zinc-600">
                                        <p>• Figma + Adobe XD (design tools)</p>
                                        <p>• Slack + Microsoft Teams (communication)</p>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </main>
                </div>
            </div>
        </section>
    );
};
