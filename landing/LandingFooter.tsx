import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Twitter, Instagram } from 'lucide-react';

export const LandingFooter: React.FC = () => {
    return (
        <footer className="bg-neutral-950 text-white">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand Section */}
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <svg
                                className="w-6 h-6 text-emerald-500"
                                viewBox="0 0 48 48"
                                aria-hidden="true"
                                strokeWidth="2"
                            >
                                <path
                                    d="M24 8 L40 36 H8 Z"
                                    fill="currentColor"
                                />
                            </svg>
                            <span className="text-lg font-semibold tracking-tight">Subguard</span>
                        </div>
                        <p className="text-sm text-neutral-400 mb-4">
                            Track, optimize, and manage your subscriptions with AI-driven insights.
                        </p>
                        <div className="flex gap-3">
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition"
                            >
                                <Linkedin className="h-4 w-4" />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition"
                            >
                                <Twitter className="h-4 w-4" />
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition"
                            >
                                <Instagram className="h-4 w-4" />
                            </a>
                            <a
                                href="https://tiktok.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 transition text-center text-xs font-bold"
                            >
                                TT
                            </a>
                        </div>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="text-sm font-semibold mb-4 text-white">COMPANY</h3>
                        <ul className="space-y-3 text-sm text-neutral-400">
                            <li>
                                <Link to="/about" className="hover:text-white transition">
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link to="/blog" className="hover:text-white transition">
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="hover:text-white transition">
                                    Contact
                                </Link>
                            </li>
                            <li>
                                <Link to="/reviews" className="hover:text-white transition">
                                    Reviews
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-sm font-semibold mb-4 text-white">LEGAL</h3>
                        <ul className="space-y-3 text-sm text-neutral-400">
                            <li>
                                <Link to="/privacy" className="hover:text-white transition">
                                    Privacy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" className="hover:text-white transition">
                                    Terms
                                </Link>
                            </li>
                            <li>
                                <Link to="/security" className="hover:text-white transition">
                                    Security
                                </Link>
                            </li>
                            <li>
                                <Link to="/cookies" className="hover:text-white transition">
                                    Cookies
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-sm font-semibold mb-4 text-white">SUPPORT</h3>
                        <ul className="space-y-3 text-sm text-neutral-400">
                            <li>
                                <Link to="/help" className="hover:text-white transition">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link to="/forum" className="hover:text-white transition">
                                    Community Forum
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="hover:text-white transition">
                                    Contact Support
                                </Link>
                            </li>
                            <li>
                                <a
                                    href="https://status.subguard.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-white transition"
                                >
                                    System Status
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 border-t border-neutral-800">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <p className="text-xs text-neutral-500">
                            © 2025 Subguard LLC. Empowering creators to master SaaS spend. All rights reserved.
                        </p>
                        <div className="flex gap-6 text-xs text-neutral-500">
                            <Link to="/privacy" className="hover:text-neutral-300 transition">
                                Privacy
                            </Link>
                            <Link to="/terms" className="hover:text-neutral-300 transition">
                                Terms
                            </Link>
                            <Link to="/security" className="hover:text-neutral-300 transition">
                                Security
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
