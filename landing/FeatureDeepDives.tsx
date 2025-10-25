import React, { useState } from 'react';
import {
    Bot, ScanSearch, Bell, TrendingDown, Shield,
    Mail, Users, Calendar, DollarSign, CheckCircle2,
    Copy, Check, AlertCircle
} from 'lucide-react';

export const FeatureDeepDives: React.FC = () => {
    const [activeDetection, setActiveDetection] = useState(0);
    const [filterActive, setFilterActive] = useState(false);
    const [alertPeriod, setAlertPeriod] = useState('7days');
    const [copied, setCopied] = useState(false);
    const [resolved, setResolved] = useState(false);

    const detections = [
        'Slack',
        'Microsoft Teams',
        'Discord',
        'Figma',
        'Adobe XD',
    ];

    React.useEffect(() => {
        const interval = setInterval(() => {
            setActiveDetection((prev) => (prev + 1) % detections.length);
        }, 1600);
        return () => clearInterval(interval);
    }, [detections.length]);

    const handleCopy = () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleResolve = () => {
        setResolved(true);
    };

    return (
        <section
            id="feature-deep-dive"
            className="bg-white py-20 px-4 sm:px-6 lg:px-8"
        >
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3 text-neutral-900">
                        Every feature, deeply built
                    </h2>
                    <p className="text-neutral-600 text-lg max-w-2xl mx-auto">
                        Not just dashboards. Real intelligence working 24/7 to optimize your subscriptions.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                    {/* 1. AI-Powered Duplicate Detection */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Bot className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">AI Duplicate Detection</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Automatically spots overlapping tools (e.g., Slack + Teams) and suggests consolidation.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="text-xs text-neutral-600 mb-2">Detected overlap:</div>
                            <div className="space-y-2">
                                {detections.map((tool, index) => (
                                    <div
                                        key={tool}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-md transition-all ${index === activeDetection
                                            ? 'bg-neutral-200 border border-neutral-300'
                                            : 'bg-white border border-neutral-200'
                                            }`}
                                    >
                                        <div className={`w-1.5 h-1.5 rounded-full ${index === activeDetection ? 'bg-neutral-100' : 'bg-neutral-400'
                                            }`}></div>
                                        <span className="text-sm text-neutral-900">{tool}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 2. Scan Detection Sources */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <ScanSearch className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Multi-Source Scanning</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Connect Gmail, bank feeds, calendar invites to auto-detect all subscriptions.
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-center">
                                <Mail className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
                                <div className="text-xs text-neutral-600">Gmail</div>
                            </div>
                            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-center">
                                <DollarSign className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
                                <div className="text-xs text-neutral-600">Bank</div>
                            </div>
                            <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-center">
                                <Calendar className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
                                <div className="text-xs text-neutral-600">Calendar</div>
                            </div>
                        </div>
                    </div>

                    {/* 3. Customizable Alerts */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Bell className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Customizable Alerts</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Get notified before renewals, price changes, or unused seat warnings.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="text-xs text-neutral-600 mb-3">Renewal reminder:</div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setAlertPeriod('7days')}
                                    className={`flex-1 px-3 py-2 rounded-md text-sm transition ${alertPeriod === '7days'
                                        ? 'bg-neutral-900 text-white'
                                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                        }`}
                                >
                                    7 days before
                                </button>
                                <button
                                    onClick={() => setAlertPeriod('24hrs')}
                                    className={`flex-1 px-3 py-2 rounded-md text-sm transition ${alertPeriod === '24hrs'
                                        ? 'bg-neutral-900 text-white'
                                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                        }`}
                                >
                                    24 hrs before
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 4. Cost Optimization Insights */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <TrendingDown className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Cost Optimization</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            AI analyzes usage patterns and suggests cheaper alternatives or plan downgrades.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="space-y-3">
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm text-neutral-600">
                                        Downgrade Notion Team Plan → Save $16/mo
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm text-neutral-600">
                                        Switch to annual billing → Save $48/year
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 5. Tax Categorization */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Tax Categorization</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Automatically tag business vs. personal expenses for easy tax filing.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-neutral-600 text-xs">
                                        <th className="text-left pb-2">Service</th>
                                        <th className="text-left pb-2">Category</th>
                                        <th className="text-right pb-2">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                    <tr>
                                        <td className="py-2 text-neutral-900">Figma</td>
                                        <td className="py-2">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-neutral-100 text-neutral-900">
                                                Business
                                            </span>
                                        </td>
                                        <td className="py-2 text-right text-neutral-900">$12</td>
                                    </tr>
                                    <tr>
                                        <td className="py-2 text-neutral-900">Netflix</td>
                                        <td className="py-2">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-neutral-200 text-neutral-600">
                                                Personal
                                            </span>
                                        </td>
                                        <td className="py-2 text-right text-neutral-900">$15</td>
                                    </tr>
                                </tbody>
                            </table>
                            {filterActive && (
                                <div className="mt-3 pt-3 border-t border-neutral-200 text-xs text-neutral-600">
                                    Showing: Business expenses only
                                </div>
                            )}
                            <button
                                onClick={() => setFilterActive(!filterActive)}
                                className="mt-3 w-full px-3 py-2 rounded-md text-sm bg-neutral-100 hover:bg-neutral-200 transition text-neutral-900"
                            >
                                {filterActive ? 'Show All' : 'Filter: Business Only'}
                            </button>
                        </div>
                    </div>

                    {/* 6. Duplicate Resolution */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <AlertCircle className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Duplicate Resolution</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            One-click resolution of duplicate tool subscriptions with smart recommendations.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className={`flex items-center justify-between p-3 rounded-md ${resolved ? 'bg-neutral-100' : 'bg-neutral-100 border border-neutral-300'
                                }`}>
                                <div className="flex items-center gap-2">
                                    {!resolved && <div className="w-2 h-2 rounded-full bg-neutral-900"></div>}
                                    <span className="text-sm text-neutral-900">Slack + Teams overlap</span>
                                    {resolved && (
                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-neutral-200 text-neutral-600">
                                            Resolved
                                        </span>
                                    )}
                                </div>
                                {!resolved && (
                                    <button
                                        onClick={handleResolve}
                                        className="px-3 py-1 rounded-md text-xs bg-neutral-900 hover:bg-neutral-800 text-white transition"
                                    >
                                        Resolve
                                    </button>
                                )}
                            </div>
                            {resolved && (
                                <div className="mt-3 text-xs text-neutral-900 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Saved $15/month by canceling Slack
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 7. Team Collaboration */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Users className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Team Collaboration</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Share subscription management with team members. Set role-based permissions.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-medium text-white">
                                            AJ
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-neutral-900">Alex Johnson</div>
                                            <div className="text-xs text-neutral-600">Owner</div>
                                        </div>
                                    </div>
                                    <span className="text-xs text-neutral-600">Full access</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-neutral-600 flex items-center justify-center text-xs font-medium text-white">
                                            SM
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-neutral-900">Sarah Miller</div>
                                            <div className="text-xs text-neutral-600">Admin</div>
                                        </div>
                                    </div>
                                    <span className="text-xs text-neutral-600">Can edit</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 8. Coupon Code Generation */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Coupon Discovery</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            AI finds and applies promo codes automatically to save you money.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="mb-3">
                                <div className="text-xs text-neutral-600 mb-2">Found coupon code:</div>
                                <div className="flex items-center gap-2">
                                    <code className="flex-1 px-3 py-2 bg-white border border-neutral-300 rounded-md text-sm font-mono text-neutral-900">
                                        SAVE20NOW
                                    </code>
                                    <button
                                        onClick={handleCopy}
                                        className="px-3 py-2 rounded-md bg-neutral-900 hover:bg-neutral-800 transition text-white"
                                    >
                                        {copied ? (
                                            <Check className="w-4 h-4" />
                                        ) : (
                                            <Copy className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                            {copied && (
                                <div className="text-xs text-neutral-900 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Copied to clipboard!
                                </div>
                            )}
                            <div className="mt-3 text-xs text-neutral-600">
                                Save 20% on Notion annual plan
                            </div>
                        </div>
                    </div>

                    {/* 9. Calendar Integration */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 hover:border-neutral-300 transition h-full flex flex-col">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-neutral-900" />
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-900">Calendar Sync</h3>
                        </div>
                        <p className="text-sm text-neutral-600 mb-4">
                            Sync renewal dates to Google/Outlook Calendar with automatic reminders.
                        </p>
                        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-neutral-900"></div>
                                        <span className="text-sm text-neutral-900">Figma renewal</span>
                                    </div>
                                    <span className="text-xs text-neutral-600">Oct 15</span>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-neutral-700"></div>
                                        <span className="text-sm text-neutral-900">Adobe renewal</span>
                                    </div>
                                    <span className="text-xs text-neutral-600">Oct 22</span>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-neutral-500"></div>
                                        <span className="text-sm text-neutral-900">Slack renewal</span>
                                    </div>
                                    <span className="text-xs text-neutral-600">Nov 1</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
