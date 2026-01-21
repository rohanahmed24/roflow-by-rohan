"use client";

import { useState, useCallback, Suspense } from "react";
import FileUpload from "@/components/FileUpload";
import { convertToWebflow, WebflowOutput } from "@/lib/converter";
import { validateFiles } from "@/lib/validation";
import { useToast } from "@/components/ToastProvider";
import { ResultSkeleton } from "@/components/Skeleton";
import { AnimationPreview } from "@/components/AnimationPreview";
import {
  Zap, Copy, Check, Code, Github, ExternalLink, RefreshCw,
  Sparkles, ChevronDown, ChevronUp, Film
} from "lucide-react";

function ConversionResult({
  result,
  onReset,
  onCopy,
  copied
}: {
  result: WebflowOutput;
  onReset: () => void;
  onCopy: () => void;
  copied: boolean;
}) {
  const [showAnimations, setShowAnimations] = useState(true);
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-900/80 p-6 rounded-2xl border border-white/10 backdrop-blur-xl shadow-2xl text-left space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${result.hasAnimations ? 'bg-purple-500/10' : 'bg-green-500/10'}`}>
            {result.hasAnimations ? (
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            ) : (
              <Zap className="w-6 h-6 text-green-400" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2">
              Conversion Complete
              {result.hasAnimations && (
                <span className="px-2 py-0.5 text-xs font-medium bg-purple-500/20 text-purple-300 rounded-full">
                  + Animations
                </span>
              )}
            </h3>
            <p className="text-sm text-slate-400">{result.elementCount} elements generated</p>
          </div>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
        >
          <RefreshCw className="w-4 h-4" />
          Start Over
        </button>
      </div>

      {/* Animation Preview Section */}
      {result.hasAnimations && result.animationBundle && (
        <div className="space-y-3">
          <button
            onClick={() => setShowAnimations(!showAnimations)}
            className="w-full flex items-center justify-between text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <Film className="w-4 h-4 text-purple-400" />
              Animation Analysis
            </span>
            {showAnimations ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAnimations && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <AnimationPreview bundle={result.animationBundle} />
            </div>
          )}
        </div>
      )}

      {/* Output JSON Section */}
      <div className="space-y-2">
        <button
          onClick={() => setShowCode(!showCode)}
          className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-300 transition-colors"
        >
          <span>Output JSON</span>
          {showCode ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showCode && (
          <div className="relative group animate-in fade-in duration-200">
            <pre className="bg-black/50 p-4 rounded-lg text-xs text-slate-300 font-mono h-48 overflow-y-auto border border-white/5 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {result.json}
            </pre>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40 pointer-events-none rounded-lg" />
          </div>
        )}
      </div>

      <button
        onClick={onCopy}
        className={`w-full py-4 px-6 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
          ${copied
            ? "bg-green-600 hover:bg-green-700 shadow-green-500/20 focus:ring-green-500"
            : result.hasAnimations
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 hover:shadow-purple-500/25 hover:-translate-y-0.5"
              : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/25 hover:-translate-y-0.5 focus:ring-indigo-500"
          }
        `}
        aria-label={copied ? "Copied to clipboard" : "Copy Webflow JSON to clipboard"}
      >
        {copied ? (
          <>
            <Check className="w-5 h-5" aria-hidden="true" />
            Copied to Clipboard!
          </>
        ) : (
          <>
            <Copy className="w-5 h-5" aria-hidden="true" />
            Copy to Webflow
            {result.hasAnimations && (
              <span className="text-xs opacity-75">(with animations)</span>
            )}
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500">
        Paste this JSON into Webflow Designer → Add Element → Embed (Cmd/Ctrl + V)
      </p>
    </div>
  );
}

function FeatureCard({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors duration-300">
      <Icon className="w-5 h-5 text-indigo-400" aria-hidden="true" />
      <span className="text-sm font-medium">{title}</span>
    </div>
  );
}

export default function Home() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<WebflowOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const { addToast } = useToast();

  const handleFilesSelected = useCallback(async (files: FileList) => {
    const validation = validateFiles(files);
    if (!validation.valid) {
      validation.errors.forEach((error) => addToast(error, "error"));
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      const output = await convertToWebflow(files);

      if (!output.success) {
        addToast(output.error || "Conversion failed", "error");
        return;
      }

      setResult(output);

      if (output.hasAnimations) {
        addToast("🎬 Animations detected and preserved!", "success");
      } else {
        addToast("Conversion completed successfully!", "success");
      }
    } catch (error) {
      console.error("Conversion failed", error);
      addToast("An unexpected error occurred during conversion", "error");
    } finally {
      setIsProcessing(false);
    }
  }, [addToast]);

  const copyToClipboard = useCallback(async () => {
    if (!result?.json) return;

    try {
      await navigator.clipboard.writeText(result.json);
      setCopied(true);
      addToast("JSON copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      addToast("Failed to copy to clipboard", "error");
    }
  }, [result, addToast]);

  const handleReset = useCallback(() => {
    setResult(null);
    setCopied(false);
  }, []);

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 lg:p-24 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden -z-10 pointer-events-none" aria-hidden="true">
        <div
          className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[150px]"
          style={{ animation: "float 8s ease-in-out infinite" }}
        />
        <div
          className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[150px]"
          style={{ animation: "float 10s ease-in-out infinite reverse" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-cyan-600/5 rounded-full blur-[180px]"
          style={{ animation: "pulse 6s ease-in-out infinite" }}
        />

        {/* Floating particles - deterministic positions to prevent hydration mismatch */}
        {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 10, 20, 30, 40, 50, 60, 70, 80, 90, 12].map((pos, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            style={{
              left: `${pos}%`,
              top: `${(pos * 7 + i * 13) % 100}%`,
              animation: `twinkle ${3 + (i % 3)}s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="z-10 w-full max-w-5xl flex flex-col items-center text-center space-y-8 sm:space-y-12">

        {/* Header */}
        <header className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" aria-hidden="true"></span>
            <span className="text-xs font-medium text-slate-300">🚀 v2.0 - Animation Preservation Engine</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight">
            Convert HTML to <br className="hidden sm:block" />
            <span
              className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400"
              style={{ animation: "gradient 5s ease-in-out infinite" }}
            >
              Webflow Elements
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Now with <span className="text-purple-400 font-semibold">full animation preservation</span>.
            CSS keyframes, transitions, hover effects, and JS libraries (GSAP, Anime.js, AOS) — all captured.
          </p>
        </header>

        {/* Action Area */}
        <section className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700" style={{ animationDelay: "150ms" }} aria-label="Conversion tool">
          {!result ? (
            <div className="bg-slate-900/50 p-1 rounded-2xl border border-white/10 backdrop-blur-xl shadow-2xl">
              <FileUpload onFilesSelected={handleFilesSelected} isProcessing={isProcessing} />
            </div>
          ) : (
            <Suspense fallback={<ResultSkeleton />}>
              <ConversionResult
                result={result}
                onReset={handleReset}
                onCopy={copyToClipboard}
                copied={copied}
              />
            </Suspense>
          )}
        </section>

        {/* Features */}
        <section className="grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-6 pt-8 sm:pt-12 w-full max-w-2xl opacity-60 hover:opacity-100 transition-opacity duration-500" aria-label="Features">
          <FeatureCard icon={Code} title="Native Elements" />
          <FeatureCard icon={Zap} title="Instant Convert" />
          <FeatureCard icon={Sparkles} title="Animations" />
          <FeatureCard icon={Check} title="CSS Preserved" />
          <FeatureCard icon={Film} title="JS Libraries" />
        </section>

        {/* Footer */}
        <footer className="pt-8 sm:pt-12 flex items-center gap-6 text-slate-500 text-sm">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-slate-300 transition-colors"
            aria-label="View source on GitHub"
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Source</span>
          </a>
          <span className="text-slate-700">•</span>
          <a
            href="https://webflow.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-slate-300 transition-colors"
            aria-label="Learn more about Webflow"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Webflow</span>
          </a>
        </footer>
      </div>

      {/* Global Animation Styles */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -30px) scale(1.1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.5; transform: translate(-50%, -50%) scale(1.1); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.5); }
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </main>
  );
}
