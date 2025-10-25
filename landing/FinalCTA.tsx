import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, PlayCircle } from 'lucide-react';

export const FinalCTA: React.FC = () => {
    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section className="bg-neutral-50 py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-20">
                <svg className="absolute left-0 top-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                            <path d="M0 32V0h32" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-neutral-400" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
            </div>

            <div className="max-w-5xl mx-auto relative">
                <div className="bg-white border-2 border-neutral-200 rounded-3xl p-12 shadow-xl">
                    {/* Badge */}
                    <div className="flex justify-center mb-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-100 border border-neutral-300">
                            <Sparkles className="w-4 h-4 text-neutral-900" />
                            <span className="text-sm text-neutral-900 font-semibold">Limited time offer</span>
                        </div>
                    </div>

                    {/* Headline */}
                    <div className="text-center mb-8">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4">
                            Stop losing money on
                            <br />
                            forgotten subscriptions
                        </h2>
                        <p className="text-xl text-neutral-700 max-w-2xl mx-auto">
                            Join 10,000+ creators who've saved over $2.4M using Subguard's AI-powered subscription management.
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        <div className="text-center p-6 bg-neutral-50 rounded-xl border border-neutral-200 shadow-sm">
                            <div className="text-4xl font-bold text-neutral-900 mb-1 tabular-nums">$247</div>
                            <div className="text-sm text-neutral-600">Avg. saved in first month</div>
                        </div>
                        <div className="text-center p-6 bg-neutral-50 rounded-xl border border-neutral-200 shadow-sm">
                            <div className="text-4xl font-bold text-neutral-900 mb-1 tabular-nums">10K+</div>
                            <div className="text-sm text-neutral-600">Active users worldwide</div>
                        </div>
                        <div className="text-center p-6 bg-neutral-50 rounded-xl border border-neutral-200 shadow-sm">
                            <div className="text-4xl font-bold text-neutral-900 mb-1 tabular-nums">4.9★</div>
                            <div className="text-sm text-neutral-600">Average user rating</div>
                        </div>
                    </div>

                    {/* Value Props */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">7-day free trial</div>
                                <div className="text-sm text-neutral-600">No credit card required to start</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">Cancel anytime</div>
                                <div className="text-sm text-neutral-600">No questions, no hassle</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">Bank-level security</div>
                                <div className="text-sm text-neutral-600">Your data is encrypted and safe</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                            </div>
                            <div>
                                <div className="font-semibold text-neutral-900">Money-back guarantee</div>
                                <div className="text-sm text-neutral-600">30 days, no questions asked</div>
                            </div>
                        </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/signup" className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-lg transition shadow-lg hover:shadow-xl hover:scale-105">
                            Start saving money today
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <button onClick={() => scrollToSection('dashboard-demo')} className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white hover:bg-neutral-50 text-neutral-900 font-bold text-lg transition border-2 border-neutral-300 hover:border-neutral-400">
                            See how it works
                            <PlayCircle className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Social Proof */}
                    <div className="text-center mt-8">
                        <div className="flex items-center justify-center gap-2 text-sm text-neutral-600">
                            <div className="flex -space-x-2">
                                <img
                                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&q=80"
                                    alt="User"
                                    className="w-8 h-8 rounded-full border-2 border-white object-cover"
                                />
                                <img
                                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&q=80"
                                    alt="User"
                                    className="w-8 h-8 rounded-full border-2 border-white object-cover"
                                />
                                <img
                                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&q=80"
                                    alt="User"
                                    className="w-8 h-8 rounded-full border-2 border-white object-cover"
                                />
                                <div className="w-8 h-8 rounded-full border-2 border-white bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                                    +10K
                                </div>
                            </div>
                            <span>
                                Joined this month. <span className="font-semibold text-neutral-900">Start your journey today.</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Trust Note */}
                <div className="text-center mt-6">
                    <p className="text-sm text-neutral-600">
                        🔒 SSL secured • 💳 No credit card required • ✅ GDPR compliant
                    </p>
                </div>
            </div>
        </section>
    );
};
