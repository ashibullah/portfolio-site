"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "./ThemeProvider";

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const isDark = theme === "dark";

    return (
        <nav
            className={`w-full fixed top-0 left-0 z-50 transition-all duration-300 ${
                scrolled
                    ? ""
                    : ""
            }`}
        >
            <div className="mt-5 px-5">
                <div className="max-w-5xl bg-white/80 dark:bg-red-950/15 backdrop-blur-md border border-gray-200/80 dark:border-white/10 shadow-sm dark:shadow-none rounded-xl mx-auto px-6 py-3 flex justify-between items-center transition-colors">
                {/* Logo */}
                <Link href={'/'} className="text-xl font-[550] text-gray-900 dark:text-white">
                    Ashib<span className="text-red-600">Ullah</span>
                </Link>

                {/* Desktop Menu + Theme Toggle */}
                <div className="hidden md:flex items-center gap-8">
                    <ul className="flex gap-8 text-md font-normal dark:font-light text-gray-800 dark:text-gray-200">
                        <li><Link href="/#home" className="hover:text-red-600 transition-colors">Home</Link></li>
                        <li><Link href="/#about" className="hover:text-red-600 transition-colors">About</Link></li>
                        <li><Link href="/#projects" className="hover:text-red-600 transition-colors">Projects</Link></li>
                        <li><Link href="/#contact" className="hover:text-red-600 transition-colors">Contact</Link></li>
                    </ul>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                        title={isDark ? "Switch to light theme" : "Switch to dark theme"}
                        className="p-2 rounded-lg border border-gray-300 dark:border-white/15 bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-500 hover:border-red-600/50 transition cursor-pointer"
                    >
                        {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
                    </button>
                </div>

                {/* Mobile Controls: Theme Toggle + Menu Button */}
                <div className="flex md:hidden items-center gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                        title={isDark ? "Switch to light theme" : "Switch to dark theme"}
                        className="p-2 rounded-lg border border-gray-300 dark:border-white/15 bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-500 transition cursor-pointer"
                    >
                        {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
                    </button>
                    <button
                        type="button"
                        aria-label="Toggle navigation menu"
                        className="text-xl text-gray-900 dark:text-white cursor-pointer"
                        onClick={() => setOpen(!open)}
                    >
                        ☰
                    </button>
                </div>
            </div>
            </div>

            {/* Mobile Menu */}
            {open && (
                <ul className="md:hidden flex flex-col items-center bg-white/95 dark:bg-black/85 text-gray-900 dark:text-white backdrop-blur-lg shadow-md border-b border-gray-200 dark:border-white/10 px-6 py-4 gap-3 text-sm mt-2 mx-5 rounded-xl">
                    <li><Link className="hover:text-red-600" href="/#home" onClick={() => setOpen(false)}>Home</Link></li>
                    <li><Link className="hover:text-red-600" href="/#about" onClick={() => setOpen(false)}>About</Link></li>
                    <li><Link className="hover:text-red-600" href="/#projects" onClick={() => setOpen(false)}>Projects</Link></li>
                    <li><Link className="hover:text-red-600" href="/#contact" onClick={() => setOpen(false)}>Contact</Link></li>
                </ul>
            )}
        </nav>
    );
};

export default Navbar;
