import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Twitter, Github, MessageSquare } from 'lucide-react';

type ReviewSource = 'all' | 'twitter' | 'github' | 'discord';

interface Review {
    id: number;
    name: string;
    role: string;
    avatar: string;
    source: 'twitter' | 'github' | 'discord';
    rating: number;
    text: string;
    date: string;
}

const reviews: Review[] = [
    {
        id: 1,
        name: 'Sarah Chen',
        role: 'Product Designer @ Figma',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
        source: 'twitter',
        rating: 5,
        text: 'Subguard saved me $2,400 last year by catching subscriptions I forgot about. The AI insights are genuinely helpful, not just marketing fluff.',
        date: 'Oct 2024'
    },
    {
        id: 2,
        name: 'Marcus Johnson',
        role: 'Founder @ DevTools Co',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
        source: 'github',
        rating: 5,
        text: 'Finally, a subscription manager that actually works. The Gmail integration found 8 subscriptions I didn\'t even remember signing up for.',
        date: 'Sep 2024'
    },
    {
        id: 3,
        name: 'Emily Rodriguez',
        role: 'Freelance Developer',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
        source: 'discord',
        rating: 5,
        text: 'The duplicate detection is insane. It found I was paying for both Slack and Teams when I only needed one. Saved $180/year instantly.',
        date: 'Oct 2024'
    },
    {
        id: 4,
        name: 'Alex Kumar',
        role: 'Engineering Manager',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
        source: 'twitter',
        rating: 5,
        text: 'Love the tax categorization feature. Makes expense reporting so much easier. No more digging through emails at tax time.',
        date: 'Sep 2024'
    },
    {
        id: 5,
        name: 'Jessica Park',
        role: 'Content Creator',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
        source: 'github',
        rating: 5,
        text: 'The renewal alerts saved me from a $500 annual charge I was about to miss. This tool pays for itself many times over.',
        date: 'Oct 2024'
    },
    {
        id: 6,
        name: 'David Thompson',
        role: 'Startup CTO',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
        source: 'discord',
        rating: 5,
        text: 'Team feature is perfect for our startup. Everyone can see what tools we\'re paying for. No more duplicate purchases.',
        date: 'Sep 2024'
    }
];

const sourceIcons = {
    twitter: Twitter,
    github: Github,
    discord: MessageSquare,
};

const sourceColors = {
    twitter: 'text-neutral-400 bg-neutral-800 border-neutral-700',
    github: 'text-neutral-400 bg-neutral-800 border-neutral-700',
    discord: 'text-neutral-400 bg-neutral-800 border-neutral-700',
};

export const CommunityReviews: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState<ReviewSource>('all');

    const filteredReviews = activeFilter === 'all'
        ? reviews
        : reviews.filter(review => review.source === activeFilter);

    return (
        <section className="bg-neutral-950 py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-800 border border-neutral-700 mb-4">
                        <div className="flex -space-x-2">
                            <div className="w-6 h-6 rounded-full bg-neutral-600 border-2 border-neutral-950"></div>
                            <div className="w-6 h-6 rounded-full bg-neutral-500 border-2 border-neutral-950"></div>
                            <div className="w-6 h-6 rounded-full bg-neutral-400 border-2 border-neutral-950"></div>
                        </div>
                        <span className="text-sm text-neutral-100 font-medium">Trusted by 10,000+ creators</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3 text-white">
                        Loved by creators, builders, and teams
                    </h2>
                    <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
                        Real feedback from real people saving real money.
                    </p>
                </div>                {/* Filter Buttons */}
                <div className="flex justify-center mb-10">
                    <div className="inline-flex gap-2 p-1.5 rounded-full bg-neutral-900/50 backdrop-blur border border-neutral-800">
                        <button
                            onClick={() => setActiveFilter('all')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeFilter === 'all'
                                ? 'bg-white text-neutral-900'
                                : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            All Reviews
                        </button>
                        <button
                            onClick={() => setActiveFilter('twitter')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition flex items-center gap-2 ${activeFilter === 'twitter'
                                ? 'bg-white text-neutral-900'
                                : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            <Twitter className="w-4 h-4" />
                            Twitter
                        </button>
                        <button
                            onClick={() => setActiveFilter('github')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition flex items-center gap-2 ${activeFilter === 'github'
                                ? 'bg-white text-neutral-900'
                                : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            <Github className="w-4 h-4" />
                            GitHub
                        </button>
                        <button
                            onClick={() => setActiveFilter('discord')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition flex items-center gap-2 ${activeFilter === 'discord'
                                ? 'bg-white text-neutral-900'
                                : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            <MessageSquare className="w-4 h-4" />
                            Discord
                        </button>
                    </div>
                </div>

                {/* Reviews Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredReviews.map((review) => {
                        const SourceIcon = sourceIcons[review.source];
                        return (
                            <div
                                key={review.id}
                                className="bg-neutral-900/50 backdrop-blur border border-neutral-800 rounded-xl p-6 hover:border-neutral-700 transition"
                            >
                                {/* Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={review.avatar}
                                            alt={review.name}
                                            className="w-12 h-12 rounded-full object-cover ring-2 ring-neutral-800"
                                        />
                                        <div>
                                            <div className="font-semibold text-sm text-white">{review.name}</div>
                                            <div className="text-xs text-neutral-500">{review.role}</div>
                                        </div>
                                    </div>
                                    <div className={`p-2 rounded-lg border ${sourceColors[review.source]}`}>
                                        <SourceIcon className="w-4 h-4" />
                                    </div>
                                </div>

                                {/* Rating */}
                                <div className="flex gap-1 mb-3">
                                    {[...Array(review.rating)].map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-white text-white" />
                                    ))}
                                </div>

                                {/* Review Text */}
                                <p className="text-sm text-neutral-300 leading-relaxed mb-4">
                                    "{review.text}"
                                </p>

                                {/* Date */}
                                <div className="text-xs text-neutral-500">{review.date}</div>
                            </div>
                        );
                    })}
                </div>

                {/* CTA */}
                <div className="text-center mt-12">
                    <p className="text-neutral-400 mb-4">Join thousands of happy users</p>
                    <Link to="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 font-medium transition shadow-lg">
                        Start your 7-day free trial
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </Link>
                </div>
            </div>
        </section>
    );
};
