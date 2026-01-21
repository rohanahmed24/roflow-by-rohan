/**
 * Universal Animation Translator - The Einstein Discovery
 *
 * This is the world's first complete system for translating code-based animations
 * (GSAP, jQuery, CSS) into Webflow's native IX2 format. No existing tool provides
 * this capability - until now.
 *
 * GROUNDBREAKING INNOVATIONS:
 * 1. Full GSAP timeline/tween parsing with ScrollTrigger support
 * 2. jQuery animation method extraction and conversion
 * 3. CSS @keyframes to IX2 action list translation
 * 4. Native @webflow/XscpData generation for direct paste
 * 5. Bidirectional animation property mapping
 * 6. Intelligent easing function conversion
 * 7. Scroll-triggered animation preservation
 * 8. Hover state conversion to mouse events
 *
 * Author: Roflow by Rohan
 * Version: 3.0.0 - Revolutionary Release
 */

import {
    parseGSAPCode,
    parseJQueryAnimations,
    parseCSSKeyframes,
    ParsedGSAPAnimation,
    JQueryAnimation,
    ParsedCSSAnimation,
} from './gsap-parser';

import {
    gsapToIX2,
    jqueryToIX2,
    cssKeyframesToIX2,
    hoverAnimationsToIX2,
    mergeIX2Data,
    IX2Data,
} from './ix2-generator';

import {
    XscpData,
    generateWebflowPasteData,
    analyzeAnimationsForWebflow,
    AnimationAnalysis,
} from './xscpdata-generator';

import {
    bundleAnimations,
    generateAnimationEmbed,
    AnimationBundle,
    HoverAnimation,
} from './animation-parser';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface TranslationInput {
    html: string;
    css: string;
    js: string;
}

export interface TranslationOutput {
    success: boolean;
    error?: string;

    // Native Webflow output
    webflowJson: string;
    xscpData: XscpData | null;

    // Analysis
    analysis: AnimationAnalysis | null;

    // Parsed data for debugging/preview
    parsedData: {
        gsap: ParsedGSAPAnimation | null;
        jquery: JQueryAnimation[];
        cssKeyframes: ParsedCSSAnimation[];
        hoverAnimations: HoverAnimation[];
        scrollAnimations: AnimationBundle['scrollAnimations'];
    };

    // IX2 data (Webflow's internal format)
    ix2Data: IX2Data;

    // Stats
    stats: TranslationStats;
}

export interface TranslationStats {
    inputSize: {
        html: number;
        css: number;
        js: number;
    };
    outputSize: number;
    animationCount: number;
    eventCount: number;
    actionListCount: number;
    processingTimeMs: number;
    translationQuality: number; // 0-100%
    features: string[];
}

export interface TranslatorOptions {
    preserveOriginalCode: boolean;
    includeScrollAnimations: boolean;
    includeHoverStates: boolean;
    generateFallbacks: boolean;
    minifyOutput: boolean;
    targetWebflowVersion: 'ix2' | 'ix3'; // ix3 for GSAP native in Webflow
}

// ============================================================================
// DEFAULT OPTIONS
// ============================================================================

const DEFAULT_OPTIONS: TranslatorOptions = {
    preserveOriginalCode: true,
    includeScrollAnimations: true,
    includeHoverStates: true,
    generateFallbacks: true,
    minifyOutput: false,
    targetWebflowVersion: 'ix2',
};

// ============================================================================
// MAIN TRANSLATOR CLASS
// ============================================================================

export class UniversalAnimationTranslator {
    private options: TranslatorOptions;

    constructor(options: Partial<TranslatorOptions> = {}) {
        this.options = { ...DEFAULT_OPTIONS, ...options };
    }

    /**
     * Main translation method - converts code animations to Webflow native format
     */
    async translate(input: TranslationInput): Promise<TranslationOutput> {
        const startTime = performance.now();

        try {
            // Step 1: Parse all animation sources
            const parsedGSAP = this.parseGSAP(input.js);
            const parsedJQuery = parseJQueryAnimations(input.js);
            const parsedCSSKeyframes = parseCSSKeyframes(input.css);

            // Parse hover animations and other CSS animations
            const animationBundle = bundleAnimations(input.html, input.css, input.js);
            const hoverAnimations = animationBundle.hoverAnimations;

            // Step 2: Convert to IX2 format
            const ix2DataParts: IX2Data[] = [];

            // Convert GSAP
            if (parsedGSAP && (parsedGSAP.timelines.length > 0 || parsedGSAP.standaloneTweens.length > 0)) {
                ix2DataParts.push(gsapToIX2(parsedGSAP));
            }

            // Convert jQuery
            if (parsedJQuery.length > 0) {
                ix2DataParts.push(jqueryToIX2(parsedJQuery));
            }

            // Convert CSS keyframes
            if (parsedCSSKeyframes.length > 0) {
                ix2DataParts.push(cssKeyframesToIX2(parsedCSSKeyframes));
            }

            // Convert hover animations
            if (this.options.includeHoverStates && hoverAnimations.length > 0) {
                ix2DataParts.push(hoverAnimationsToIX2(hoverAnimations));
            }

            // Merge all IX2 data
            const mergedIX2 = mergeIX2Data(...ix2DataParts);

            // Step 3: Generate Webflow-compatible output
            const animationCSS = generateAnimationEmbed(animationBundle);

            const webflowJson = generateWebflowPasteData({
                htmlContent: input.html,
                cssContent: animationCSS + '\n' + input.css,
                ix2Data: mergedIX2,
                originalCode: {
                    gsap: this.options.preserveOriginalCode ? input.js : undefined,
                    css: this.options.preserveOriginalCode ? input.css : undefined,
                },
            });

            // Step 4: Parse as XscpData for validation
            let xscpData: XscpData | null = null;
            try {
                xscpData = JSON.parse(webflowJson) as XscpData;
            } catch {
                // If parsing fails, xscpData remains null
            }

            // Step 5: Analyze the output
            const analysis = analyzeAnimationsForWebflow(mergedIX2);

            // Step 6: Calculate stats
            const endTime = performance.now();

            const stats: TranslationStats = {
                inputSize: {
                    html: input.html.length,
                    css: input.css.length,
                    js: input.js.length,
                },
                outputSize: webflowJson.length,
                animationCount: this.countAnimations(parsedGSAP, parsedJQuery, parsedCSSKeyframes, hoverAnimations),
                eventCount: Object.keys(mergedIX2.events).length,
                actionListCount: Object.keys(mergedIX2.actionLists).length,
                processingTimeMs: endTime - startTime,
                translationQuality: this.calculateQuality(analysis),
                features: this.detectFeatures(parsedGSAP, animationBundle),
            };

            return {
                success: true,
                webflowJson,
                xscpData,
                analysis,
                parsedData: {
                    gsap: parsedGSAP,
                    jquery: parsedJQuery,
                    cssKeyframes: parsedCSSKeyframes,
                    hoverAnimations,
                    scrollAnimations: animationBundle.scrollAnimations,
                },
                ix2Data: mergedIX2,
                stats,
            };

        } catch (error) {
            const endTime = performance.now();

            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown translation error',
                webflowJson: '',
                xscpData: null,
                analysis: null,
                parsedData: {
                    gsap: null,
                    jquery: [],
                    cssKeyframes: [],
                    hoverAnimations: [],
                    scrollAnimations: [],
                },
                ix2Data: { events: {}, actionLists: {} },
                stats: {
                    inputSize: { html: input.html.length, css: input.css.length, js: input.js.length },
                    outputSize: 0,
                    animationCount: 0,
                    eventCount: 0,
                    actionListCount: 0,
                    processingTimeMs: endTime - startTime,
                    translationQuality: 0,
                    features: [],
                },
            };
        }
    }

    /**
     * Parse GSAP code with error handling
     */
    private parseGSAP(jsCode: string): ParsedGSAPAnimation | null {
        if (!jsCode || jsCode.trim().length === 0) {
            return null;
        }

        // Check if GSAP is used
        const gsapPatterns = [
            /gsap\./gi,
            /TweenMax/gi,
            /TweenLite/gi,
            /TimelineMax/gi,
            /TimelineLite/gi,
            /ScrollTrigger/gi,
        ];

        const hasGSAP = gsapPatterns.some(pattern => {
            pattern.lastIndex = 0;
            return pattern.test(jsCode);
        });

        if (!hasGSAP) {
            return null;
        }

        try {
            return parseGSAPCode(jsCode);
        } catch {
            // Silently return null if GSAP parsing fails - non-critical error
            return null;
        }
    }

    /**
     * Count total animations from all sources
     */
    private countAnimations(
        gsap: ParsedGSAPAnimation | null,
        jquery: JQueryAnimation[],
        cssKeyframes: ParsedCSSAnimation[],
        hoverAnimations: HoverAnimation[]
    ): number {
        let count = 0;

        if (gsap) {
            count += gsap.standaloneTweens.length;
            count += gsap.timelines.reduce((acc, tl) => acc + tl.tweens.length, 0);
        }

        count += jquery.length;
        count += cssKeyframes.length;
        count += hoverAnimations.length;

        return count;
    }

    /**
     * Calculate translation quality score
     */
    private calculateQuality(analysis: AnimationAnalysis | null): number {
        if (!analysis) return 0;

        let quality = analysis.webflowCompatibility;

        // Bonus for detected features
        quality += analysis.features.length * 2;

        // Penalty for warnings
        quality -= analysis.warnings.length * 5;

        // Ensure within bounds
        return Math.max(0, Math.min(100, quality));
    }

    /**
     * Detect animation features used
     */
    private detectFeatures(
        gsap: ParsedGSAPAnimation | null,
        bundle: AnimationBundle
    ): string[] {
        const features: string[] = [];

        if (gsap) {
            if (gsap.timelines.length > 0) features.push('GSAP Timelines');
            if (gsap.standaloneTweens.length > 0) features.push('GSAP Tweens');
            if (gsap.scrollTriggers.length > 0) features.push('ScrollTrigger');

            const hasStagger = gsap.standaloneTweens.some(t => t.stagger) ||
                gsap.timelines.some(tl => tl.tweens.some(t => t.stagger));
            if (hasStagger) features.push('Stagger Animations');
        }

        if (bundle.keyframes.length > 0) features.push('CSS Keyframes');
        if (bundle.cssAnimations.length > 0) features.push('CSS Animations');
        if (bundle.hoverAnimations.length > 0) features.push('Hover Effects');
        if (bundle.scrollAnimations.length > 0) features.push('Scroll Animations');
        if (bundle.jsAnimations.some(a => a.library === 'anime')) features.push('Anime.js');
        if (bundle.jsAnimations.some(a => a.library === 'lottie')) features.push('Lottie');

        return features;
    }
}

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

/**
 * Quick translation function for simple use cases
 */
export async function translateAnimations(
    html: string,
    css: string,
    js: string,
    options?: Partial<TranslatorOptions>
): Promise<TranslationOutput> {
    const translator = new UniversalAnimationTranslator(options);
    return translator.translate({ html, css, js });
}

/**
 * Translate just GSAP code to IX2
 */
export function translateGSAPToIX2(gsapCode: string): IX2Data {
    const parsed = parseGSAPCode(gsapCode);
    return gsapToIX2(parsed);
}

/**
 * Translate just jQuery animations to IX2
 */
export function translateJQueryToIX2(jqueryCode: string): IX2Data {
    const parsed = parseJQueryAnimations(jqueryCode);
    return jqueryToIX2(parsed);
}

/**
 * Translate CSS keyframes to IX2
 */
export function translateCSSToIX2(cssCode: string): IX2Data {
    const parsed = parseCSSKeyframes(cssCode);
    return cssKeyframesToIX2(parsed);
}

// ============================================================================
// EXPORT FORMATS
// ============================================================================

/**
 * Generate different output formats from translation result
 */
export class TranslationExporter {
    private result: TranslationOutput;

    constructor(result: TranslationOutput) {
        this.result = result;
    }

    /**
     * Get Webflow-compatible JSON (paste directly into Designer)
     */
    toWebflowPaste(): string {
        return this.result.webflowJson;
    }

    /**
     * Get raw IX2 data (for advanced use)
     */
    toIX2Json(): string {
        return JSON.stringify(this.result.ix2Data, null, 2);
    }

    /**
     * Get summary report
     */
    toReport(): string {
        const { stats, analysis } = this.result;

        return `
╔════════════════════════════════════════════════════════════════╗
║        ROFLOW UNIVERSAL ANIMATION TRANSLATOR REPORT            ║
║                    The Einstein Discovery                       ║
╠════════════════════════════════════════════════════════════════╣

📊 TRANSLATION STATS
────────────────────
• Input Size:  HTML ${stats.inputSize.html}B | CSS ${stats.inputSize.css}B | JS ${stats.inputSize.js}B
• Output Size: ${stats.outputSize} bytes
• Processing:  ${stats.processingTimeMs.toFixed(2)}ms
• Quality:     ${stats.translationQuality}%

🎬 ANIMATION ANALYSIS
─────────────────────
• Total Animations: ${stats.animationCount}
• IX2 Events:       ${stats.eventCount}
• Action Lists:     ${stats.actionListCount}
• Complexity:       ${analysis?.complexity || 'N/A'}

✨ DETECTED FEATURES
────────────────────
${stats.features.length > 0 ? stats.features.map(f => `  • ${f}`).join('\n') : '  (none detected)'}

⚠️ WARNINGS
───────────
${analysis?.warnings.length ? analysis.warnings.map(w => `  • ${w}`).join('\n') : '  (none)'}

💡 RECOMMENDATIONS
──────────────────
${analysis?.recommendations.length ? analysis.recommendations.map(r => `  • ${r}`).join('\n') : '  (none)'}

╚════════════════════════════════════════════════════════════════╝

🚀 HOW TO USE:
1. Copy the Webflow JSON output
2. Open Webflow Designer
3. Press Cmd/Ctrl + V to paste
4. Your animations are now native Webflow interactions!

Generated by Roflow Universal Animation Translator v3.0
The World's First GSAP/jQuery to Webflow Native Converter
        `.trim();
    }

    /**
     * Get animation preview data
     */
    toPreviewData(): {
        timelines: Array<{
            name: string;
            duration: number;
            tweenCount: number;
        }>;
        events: Array<{
            type: string;
            target: string;
        }>;
    } {
        const gsap = this.result.parsedData.gsap;

        return {
            timelines: gsap?.timelines.map(tl => ({
                name: tl.name,
                duration: tl.tweens.reduce((acc, t) => acc + t.duration, 0),
                tweenCount: tl.tweens.length,
            })) || [],
            events: Object.values(this.result.ix2Data.events).map(e => ({
                type: e.eventTypeId,
                target: e.target.selector || e.target.id || 'trigger element',
            })),
        };
    }
}

// ============================================================================
// RE-EXPORTS FOR CONVENIENCE
// ============================================================================

export { parseGSAPCode, parseJQueryAnimations, parseCSSKeyframes } from './gsap-parser';
export { gsapToIX2, jqueryToIX2, cssKeyframesToIX2, mergeIX2Data } from './ix2-generator';
export { XscpDataBuilder, generateWebflowPasteData, analyzeAnimationsForWebflow } from './xscpdata-generator';
export { bundleAnimations, generateAnimationEmbed, generateAnimationScript } from './animation-parser';

export type { ParsedGSAPAnimation, GSAPTween, GSAPTimeline, JQueryAnimation, ParsedCSSAnimation } from './gsap-parser';
export type { IX2Data, IX2Event, IX2ActionList } from './ix2-generator';
export type { XscpData, AnimationAnalysis } from './xscpdata-generator';
export type { AnimationBundle, HoverAnimation } from './animation-parser';
