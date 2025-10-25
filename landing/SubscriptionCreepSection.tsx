import React from 'react';
import {
    Mail, CreditCard, Database, Send, Atom, FileText, Receipt,
    RefreshCw, Copy, TrendingUp, Users, Calendar, BadgeAlert
} from 'lucide-react';
import { FatigueCurveChart } from './FatigueCurveChart';

export const SubscriptionCreepSection: React.FC = () => {
    const integrations = [
        { name: 'Gmail', icon: Mail },
        { name: 'Stripe', icon: CreditCard },
        { name: 'Tigris DB', icon: Database },
        { name: 'Resend', icon: Send },
        { name: 'OpenAI', icon: Atom },
        { name: 'QuickBooks', icon: FileText },
        { name: 'Xero', icon: Receipt },
    ];

    const stats = [
        {
            icon: RefreshCw,
            label: 'Auto-renewals on autopilot',
            value: '78% of freelancers forget to cancel free trials before charges hit - source: TechRepublic',
        },
        {
            icon: Copy,
            label: 'Duplicate tools',
            value: '3 in 5 small businesses pay for overlapping software (e.g., 2 design tools, 3 project managers)',
        },
        {
            icon: TrendingUp,
            label: 'Price hikes',
            value: 'SaaS prices increased 23% since 2020 – most users never notice until it\'s too late',
        },
        {
            icon: Users,
            label: 'Unused seats',
            value: '41% of team licenses go idle (costing $192/user/month on average)',
        },
    ];

    const badges = [
        { icon: BadgeAlert, label: '12–20+ tools per team' },
        { icon: Users, label: 'Unused seats add up' },
        { icon: Calendar, label: 'Missed renewal windows' },
    ];

    return (
        <section id="subscription-fatigue" className="sm:px-6 lg:px-8 overflow-hidden max-w-7xl mr-auto ml-auto pt-16 pr-4 pb-16 pl-4 relative">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
                {/* Left Copy */}
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 mb-4">
                        <BadgeAlert className="w-4 h-4 text-neutral-600" />
                        <span className="text-xs text-neutral-600">The hidden SaaS trap killing your profits</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900 mb-4">
                        Is "subscription creep" silently draining your business profits?
                    </h2>

                    <p className="text-neutral-600 text-base mb-6">
                        Freelancers and small teams lose an average of $637/year to unused or redundant SaaS tools. Here's how it happens:
                    </p>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {stats.map((stat, index) => (
                            <div key={index} className="bg-white border border-neutral-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0">
                                        <stat.icon className="w-4 h-4 text-neutral-900" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-neutral-900 mb-1">
                                            {stat.label}
                                        </h4>
                                        <p className="text-xs text-neutral-600 leading-relaxed">
                                            {stat.value}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Bottom Badges */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        {badges.map((badge, index) => (
                            <div key={index} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-100 border border-neutral-200">
                                <badge.icon className="w-4 h-4 text-neutral-600" />
                                <span className="text-xs text-neutral-600">{badge.label}</span>
                            </div>
                        ))}
                    </div>

                    <p className="text-sm text-neutral-600">
                        Subguard flags these leaks in real-time. See how this works below:
                    </p>
                </div>

                {/* Right Visual - Chart + Cards */}
                <div>
                    <FatigueCurveChart />
                </div>
            </div>

            {/* Integrations Strip */}
            <div className="border-t border-neutral-200 mt-16 pt-8">
                <p className="text-xs uppercase tracking-wider text-neutral-500 text-center mb-4">
                    INTEGRATES WITH
                </p>
                <div className="flex flex-wrap text-neutral-400 gap-x-10 gap-y-3 items-center justify-center">
                    {integrations.map((integration, index) => (
                        <div key={index} className="flex items-center gap-2 text-neutral-600">
                            <integration.icon className="w-5 h-5" />
                            <span className="text-sm">{integration.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
