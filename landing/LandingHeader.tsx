import React from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';

interface LandingHeaderProps {
    onNavigate: (id: string) => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({ onNavigate }) => {
    return (
        <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/70 border-b border-neutral-200/70">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2">
                        {/* Subguard Logo */}
                        <img
                            src="/src/assets/subguard-new-logo.png"
                            alt="Subguard Icon"
                            className="h-8"
                        />
                        <img
                            src="/src/assets/Subguard_text_logo.png"
                            alt="Subguard"
                            className="h-6"
                        />
                    </Link>

                    <nav className="hidden md:flex items-center gap-7 text-sm text-neutral-600">
                        <button
                            onClick={() => onNavigate('subscription-fatigue')}
                            className="hover:text-neutral-900 transition"
                        >
                            Product
                        </button>
                        <button
                            onClick={() => onNavigate('feature-deep-dive')}
                            className="hover:text-neutral-900 transition"
                        >
                            Features
                        </button>
                        <button
                            onClick={() => onNavigate('pricing')}
                            className="hover:text-neutral-900 transition"
                        >
                            Pricing
                        </button>
                        <button
                            onClick={() => onNavigate('faq')}
                            className="hover:text-neutral-900 transition"
                        >
                            FAQ
                        </button>
                    </nav>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="hidden sm:inline-flex items-center gap-2 hover:text-neutral-900 text-sm text-neutral-700"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/signup"
                            className="inline-flex items-center gap-2 hover:bg-neutral-800 transition text-sm font-medium text-white bg-neutral-900 rounded-md pt-2 pr-4 pb-2 pl-4"
                        >
                            Start 7‑day free trial
                        </Link>

                        {/* Mobile Menu Button */}
                        <button className="md:hidden p-2 rounded-md hover:bg-neutral-100">
                            <Menu className="h-5 w-5 text-neutral-700" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};
