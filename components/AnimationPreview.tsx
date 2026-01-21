"use client";

import { AnimationBundle } from "@/lib/animation-parser";
import { Sparkles, Zap, MousePointer2, ScrollText, Code2, Check } from "lucide-react";

interface AnimationPreviewProps {
    bundle: AnimationBundle;
}

export function AnimationPreview({ bundle }: AnimationPreviewProps) {
    const stats = [
        {
            icon: Sparkles,
            label: "Keyframes",
            count: bundle.keyframes.length,
            color: "text-purple-400",
            bgColor: "bg-purple-500/10",
        },
        {
            icon: Zap,
            label: "CSS Animations",
            count: bundle.cssAnimations.length,
            color: "text-yellow-400",
            bgColor: "bg-yellow-500/10",
        },
        {
            icon: MousePointer2,
            label: "Hover Effects",
            count: bundle.hoverAnimations.length,
            color: "text-blue-400",
            bgColor: "bg-blue-500/10",
        },
        {
            icon: ScrollText,
            label: "Scroll Animations",
            count: bundle.scrollAnimations.length,
            color: "text-green-400",
            bgColor: "bg-green-500/10",
        },
        {
            icon: Code2,
            label: "JS Libraries",
            count: bundle.jsAnimations.length,
            color: "text-orange-400",
            bgColor: "bg-orange-500/10",
        },
    ];

    const detectedLibraries = bundle.jsAnimations.map((a) => a.library);
    const uniqueLibraries = [...new Set(detectedLibraries)].filter(l => l !== "unknown");

    const keyframeNames = bundle.keyframes.map((k) => k.name);

    const totalAnimations = stats.reduce((sum, s) => sum + s.count, 0);

    if (totalAnimations === 0) {
        return (
            <div className="text-center py-4 text-slate-500 text-sm">
                No animations detected in your files.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Animation Stats Grid */}
            <div className="grid grid-cols-5 gap-2">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className={`${stat.bgColor} rounded-lg p-3 text-center transition-transform hover:scale-105`}
                    >
                        <stat.icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
                        <div className={`text-lg font-bold ${stat.color}`}>{stat.count}</div>
                        <div className="text-xs text-slate-400 truncate">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Detected Libraries */}
            {uniqueLibraries.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Detected Libraries
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {uniqueLibraries.map((lib) => (
                            <span
                                key={lib}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-medium"
                            >
                                <Check className="w-3 h-3" />
                                {lib.toUpperCase()}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Keyframe Names */}
            {keyframeNames.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Keyframe Animations
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {keyframeNames.slice(0, 10).map((name) => (
                            <span
                                key={name}
                                className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-xs font-mono"
                            >
                                @{name}
                            </span>
                        ))}
                        {keyframeNames.length > 10 && (
                            <span className="px-2 py-1 rounded bg-slate-800 text-slate-500 text-xs">
                                +{keyframeNames.length - 10} more
                            </span>
                        )}
                    </div>
                </div>
            )}

            {/* Animation Preview Visualization */}
            <div className="relative h-16 bg-slate-900 rounded-lg overflow-hidden">
                {/* Animated gradient bar */}
                <div
                    className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-green-500/20"
                    style={{
                        animation: "shimmer 2s ease-in-out infinite",
                    }}
                />

                {/* Bouncing dots representing animations */}
                <div className="absolute inset-0 flex items-center justify-center gap-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="w-3 h-3 rounded-full bg-indigo-500"
                            style={{
                                animation: `bounce 1s ease-in-out ${i * 0.1}s infinite`,
                            }}
                        />
                    ))}
                </div>

                {/* Label */}
                <div className="absolute bottom-2 right-3 text-xs text-slate-500">
                    {totalAnimations} animation{totalAnimations !== 1 ? "s" : ""} preserved
                </div>
            </div>

            <style jsx>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.3; transform: translateX(-10%); }
          50% { opacity: 0.7; transform: translateX(10%); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
        </div>
    );
}
