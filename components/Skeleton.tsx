export function SkeletonBox({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse bg-slate-700/50 rounded-lg ${className}`}
            aria-hidden="true"
        />
    );
}

export function UploadSkeleton() {
    return (
        <div className="w-full max-w-2xl mx-auto p-4">
            <div className="h-64 rounded-xl border-2 border-dashed border-slate-700 bg-slate-800/50 flex flex-col items-center justify-center gap-4">
                <SkeletonBox className="w-12 h-12 rounded-full" />
                <SkeletonBox className="w-48 h-4" />
                <SkeletonBox className="w-32 h-3" />
            </div>
        </div>
    );
}

export function ResultSkeleton() {
    return (
        <div className="w-full max-w-2xl mx-auto bg-slate-900/80 p-6 rounded-2xl border border-white/10 space-y-6">
            <div className="flex items-center gap-3">
                <SkeletonBox className="w-10 h-10 rounded-lg" />
                <div className="space-y-2 flex-1">
                    <SkeletonBox className="w-32 h-4" />
                    <SkeletonBox className="w-24 h-3" />
                </div>
            </div>
            <SkeletonBox className="w-full h-40 rounded-lg" />
            <SkeletonBox className="w-full h-12 rounded-xl" />
        </div>
    );
}
