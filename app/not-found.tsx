"use client";

import Link from "next/link";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-background">
            <div className="max-w-md w-full text-center space-y-6">
                <div className="inline-flex p-4 rounded-full bg-indigo-500/10">
                    <AlertCircle className="w-12 h-12 text-indigo-400" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-6xl font-bold text-foreground">404</h1>
                    <p className="text-xl text-slate-300">Page not found</p>
                    <p className="text-slate-500">
                        The page you&apos;re looking for doesn&apos;t exist or has been moved.
                    </p>
                </div>
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors"
                >
                    <Home className="w-4 h-4" />
                    Back to Home
                </Link>
            </div>
        </div>
    );
}
