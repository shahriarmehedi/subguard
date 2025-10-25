import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Sparkles, TrendingUp, Shield, CheckCircle2, Zap, PlayCircle } from 'lucide-react';

export const OnboardingSection: React.FC = () => {
    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-100 border border-neutral-300 mb-4">
                        <Zap className="w-4 h-4 text-neutral-900" />
                        <span className="text-sm text-neutral-900 font-medium">Get started in 60 seconds</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900 mb-3">
                        Three steps to subscription clarity
                    </h2>
                    <p className="text-neutral-600 text-lg max-w-2xl mx-auto">
                        No credit card required for trial. Cancel anytime. We respect your data.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {/* Step 1 */}
                    <div className="relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            1
                        </div>
                        <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl p-8 h-full shadow-sm hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-4">
                                <Mail className="w-7 h-7 text-neutral-900" />
                            </div>
                            <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                                Connect Your Sources
                            </h3>
                            <p className="text-neutral-600 mb-4">
                                Link Gmail, bank accounts, or manually add subscriptions. We scan for recurring charges automatically.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-300 text-xs text-neutral-900">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Gmail
                                </span>
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-300 text-xs text-neutral-900">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Bank
                                </span>
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-300 text-xs text-neutral-900">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Manual
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            2
                        </div>
                        <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl p-8 h-full shadow-sm hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-4">
                                <Sparkles className="w-7 h-7 text-neutral-900" />
                            </div>
                            <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                                AI Analyzes Everything
                            </h3>
                            <p className="text-neutral-600 mb-4">
                                Our AI identifies duplicates, finds cheaper alternatives, and calculates potential savings instantly.
                            </p>
                            <div className="space-y-2">
                                <div className="flex items-start gap-2 text-sm text-neutral-700">
                                    <CheckCircle2 className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" />
                                    <span>Duplicate detection</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm text-neutral-700">
                                    <CheckCircle2 className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" />
                                    <span>Alternative recommendations</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm text-neutral-700">
                                    <CheckCircle2 className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" />
                                    <span>Usage pattern analysis</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-neutral-700 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            3
                        </div>
                        <div className="bg-gradient-to-br from-white to-neutral-50 border border-neutral-200 rounded-2xl p-8 h-full shadow-sm hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center mb-4">
                                <TrendingUp className="w-7 h-7 text-neutral-900" />
                            </div>
                            <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                                Start Saving Money
                            </h3>
                            <p className="text-neutral-600 mb-4">
                                Review AI suggestions, set renewal alerts, and watch your savings grow month over month.
                            </p>
                            <div className="bg-neutral-100 border border-neutral-300 rounded-lg p-4">
                                <div className="text-xs text-neutral-600 mb-1">Average first-month savings</div>
                                <div className="text-3xl font-bold text-neutral-900 tabular-nums">$247</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trust Badges */}
                <div className="bg-gradient-to-br from-neutral-50 to-white border border-neutral-200 rounded-2xl p-8 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Shield className="w-6 h-6 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">Bank-level security</div>
                                <div className="text-sm text-neutral-600">256-bit encryption</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <CheckCircle2 className="w-6 h-6 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">No credit card</div>
                                <div className="text-sm text-neutral-600">For 7-day trial</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Zap className="w-6 h-6 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">Cancel anytime</div>
                                <div className="text-sm text-neutral-600">No questions asked</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                                <Shield className="w-6 h-6 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">GDPR compliant</div>
                                <div className="text-sm text-neutral-600">Your data is safe</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
                    <Link to="/signup" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold transition shadow-lg">
                        Start 7-day free trial
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </Link>
                    <button onClick={() => scrollToSection('dashboard-demo')} className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg bg-white hover:bg-neutral-50 text-neutral-900 font-semibold transition border-2 border-neutral-200">
                        See how it works
                        <PlayCircle className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </section>
    );
};
