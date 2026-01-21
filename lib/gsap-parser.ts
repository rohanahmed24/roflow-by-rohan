/**
 * GSAP Animation Parser - Groundbreaking Code-to-Structure Translator
 *
 * This is the world's first comprehensive GSAP code parser that extracts
 * animation data into a structured format suitable for conversion to
 * Webflow IX2 native animations.
 *
 * Supports: gsap.to(), gsap.from(), gsap.fromTo(), gsap.set(),
 * gsap.timeline(), ScrollTrigger, stagger, easing, and more.
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface GSAPTween {
    id: string;
    type: 'to' | 'from' | 'fromTo' | 'set';
    targets: string[];
    duration: number;
    delay: number;
    ease: string;
    repeat: number;
    yoyo: boolean;
    stagger: number | StaggerConfig | null;
    fromVars: AnimationVars | null;
    toVars: AnimationVars;
    scrollTrigger: ScrollTriggerConfig | null;
    position: string | number; // Timeline position parameter
}

export interface StaggerConfig {
    each: number;
    from: 'start' | 'end' | 'center' | 'edges' | 'random' | number;
    grid: [number, number] | 'auto' | null;
    axis: 'x' | 'y' | null;
    ease: string;
}

export interface ScrollTriggerConfig {
    trigger: string;
    start: string;
    end: string;
    scrub: boolean | number;
    pin: boolean | string;
    markers: boolean;
    toggleActions: string;
    toggleClass: string | null;
}

export interface AnimationVars {
    // Transform properties
    x?: number | string;
    y?: number | string;
    z?: number | string;
    rotation?: number;
    rotationX?: number;
    rotationY?: number;
    rotationZ?: number;
    scale?: number;
    scaleX?: number;
    scaleY?: number;
    scaleZ?: number;
    skewX?: number;
    skewY?: number;
    transformOrigin?: string;

    // Style properties
    opacity?: number;
    width?: number | string;
    height?: number | string;
    backgroundColor?: string;
    color?: string;
    borderColor?: string;
    borderWidth?: number | string;
    borderRadius?: number | string;

    // Position
    top?: number | string;
    left?: number | string;
    right?: number | string;
    bottom?: number | string;

    // Other animatable properties
    autoAlpha?: number;
    filter?: string;
    clipPath?: string;

    // Custom properties (CSS variables, etc.)
    [key: string]: unknown;
}

export interface GSAPTimeline {
    id: string;
    name: string;
    tweens: GSAPTween[];
    defaults: Partial<GSAPTween>;
    repeat: number;
    repeatDelay: number;
    yoyo: boolean;
    paused: boolean;
    labels: Record<string, number>;
    scrollTrigger: ScrollTriggerConfig | null;
}

export interface ParsedGSAPAnimation {
    timelines: GSAPTimeline[];
    standaloneTweens: GSAPTween[];
    scrollTriggers: ScrollTriggerConfig[];
    detectedTargets: string[];
    totalDuration: number;
    complexity: 'simple' | 'moderate' | 'complex';
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateId(): string {
    return 'gsap_' + Math.random().toString(36).substring(2, 11);
}

function parseNumber(value: string | undefined, defaultVal: number = 0): number {
    if (value === undefined) return defaultVal;
    const num = parseFloat(value);
    return isNaN(num) ? defaultVal : num;
}

function cleanString(str: string): string {
    return str.replace(/['"]/g, '').trim();
}

// ============================================================================
// EASING CONVERTER
// ============================================================================

export const GSAP_TO_WEBFLOW_EASING: Record<string, string> = {
    // Power easings
    'none': 'linear',
    'linear': 'linear',
    'power1': 'ease',
    'power1.in': 'easeIn',
    'power1.out': 'easeOut',
    'power1.inOut': 'easeInOut',
    'power2': 'ease',
    'power2.in': 'easeIn',
    'power2.out': 'easeOut',
    'power2.inOut': 'easeInOut',
    'power3': 'ease',
    'power3.in': 'easeIn',
    'power3.out': 'easeOut',
    'power3.inOut': 'easeInOut',
    'power4': 'ease',
    'power4.in': 'easeIn',
    'power4.out': 'easeOut',
    'power4.inOut': 'easeInOut',

    // Named easings
    'ease': 'ease',
    'ease-in': 'easeIn',
    'ease-out': 'easeOut',
    'ease-in-out': 'easeInOut',

    // Expo
    'expo': 'outExpo',
    'expo.in': 'inExpo',
    'expo.out': 'outExpo',
    'expo.inOut': 'inOutExpo',

    // Circ
    'circ': 'outCirc',
    'circ.in': 'inCirc',
    'circ.out': 'outCirc',
    'circ.inOut': 'inOutCirc',

    // Sine
    'sine': 'outSine',
    'sine.in': 'inSine',
    'sine.out': 'outSine',
    'sine.inOut': 'inOutSine',

    // Back
    'back': 'outBack',
    'back.in': 'inBack',
    'back.out': 'outBack',
    'back.inOut': 'inOutBack',

    // Bounce
    'bounce': 'outBounce',
    'bounce.in': 'inBounce',
    'bounce.out': 'outBounce',
    'bounce.inOut': 'inOutBounce',

    // Elastic
    'elastic': 'outElastic',
    'elastic.in': 'inElastic',
    'elastic.out': 'outElastic',
    'elastic.inOut': 'inOutElastic',

    // Quart (Webflow default naming)
    'quart': 'outQuart',
    'quart.in': 'inQuart',
    'quart.out': 'outQuart',
    'quart.inOut': 'inOutQuart',

    // Quint
    'quint': 'outQuint',
    'quint.in': 'inQuint',
    'quint.out': 'outQuint',
    'quint.inOut': 'inOutQuint',
};

export function convertGSAPEasing(gsapEase: string): string {
    const normalized = gsapEase.toLowerCase().replace(/["']/g, '');
    return GSAP_TO_WEBFLOW_EASING[normalized] || 'ease';
}

// ============================================================================
// GSAP CODE PARSER
// ============================================================================

/**
 * Extract object literal from GSAP function call
 */
function extractObjectLiteral(code: string, startIndex: number): { obj: string; endIndex: number } | null {
    let depth = 0;
    let start = -1;
    let inString = false;
    let stringChar = '';

    for (let i = startIndex; i < code.length; i++) {
        const char = code[i];

        // Handle string boundaries
        if ((char === '"' || char === "'" || char === '`') && code[i - 1] !== '\\') {
            if (!inString) {
                inString = true;
                stringChar = char;
            } else if (char === stringChar) {
                inString = false;
            }
            continue;
        }

        if (inString) continue;

        if (char === '{') {
            if (depth === 0) start = i;
            depth++;
        } else if (char === '}') {
            depth--;
            if (depth === 0 && start !== -1) {
                return { obj: code.substring(start, i + 1), endIndex: i };
            }
        }
    }

    return null;
}

/**
 * Parse a JavaScript object literal string into AnimationVars
 */
function parseObjectLiteral(objStr: string): AnimationVars {
    const vars: AnimationVars = {};

    // Remove outer braces
    const inner = objStr.slice(1, -1).trim();

    // Match key-value pairs (handles nested objects, arrays, functions)
    const propRegex = /(\w+)\s*:\s*(?:(\{[^{}]*\})|(\[[^\[\]]*\])|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)*')|(`(?:[^`\\]|\\.)*`)|([^,}]+))/g;
    let match;

    while ((match = propRegex.exec(inner)) !== null) {
        const key = match[1];
        const value = match[2] || match[3] || match[4] || match[5] || match[6] || match[7];

        if (value) {
            const cleanValue = value.trim();

            // Parse numeric values
            if (/^-?\d*\.?\d+$/.test(cleanValue)) {
                vars[key] = parseFloat(cleanValue);
            }
            // Parse string values
            else if (/^["'`]/.test(cleanValue)) {
                vars[key] = cleanString(cleanValue);
            }
            // Parse boolean
            else if (cleanValue === 'true' || cleanValue === 'false') {
                vars[key] = cleanValue === 'true';
            }
            // Keep as string for complex values
            else {
                vars[key] = cleanValue;
            }
        }
    }

    return vars;
}

/**
 * Extract targets from GSAP call
 */
function extractTargets(code: string): string[] {
    const targets: string[] = [];

    // Match string selectors
    const selectorRegex = /["'`]([#.][a-zA-Z0-9_-]+(?:\s*,\s*[#.][a-zA-Z0-9_-]+)*)["'`]/g;
    let match;

    while ((match = selectorRegex.exec(code)) !== null) {
        match[1].split(',').forEach(sel => {
            const clean = sel.trim();
            if (clean && !targets.includes(clean)) {
                targets.push(clean);
            }
        });
    }

    // Match element references like document.querySelector
    const queryRegex = /querySelector(?:All)?\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g;
    while ((match = queryRegex.exec(code)) !== null) {
        if (!targets.includes(match[1])) {
            targets.push(match[1]);
        }
    }

    return targets;
}

/**
 * Parse a single GSAP tween call (to, from, fromTo, set)
 */
function parseGSAPTween(code: string, type: 'to' | 'from' | 'fromTo' | 'set'): GSAPTween | null {
    const tween: GSAPTween = {
        id: generateId(),
        type,
        targets: [],
        duration: type === 'set' ? 0 : 0.5,
        delay: 0,
        ease: 'power1.out',
        repeat: 0,
        yoyo: false,
        stagger: null,
        fromVars: null,
        toVars: {},
        scrollTrigger: null,
        position: 0,
    };

    // Extract targets
    tween.targets = extractTargets(code);

    // Find and parse object literals
    const firstObjMatch = extractObjectLiteral(code, 0);
    if (!firstObjMatch) return null;

    if (type === 'fromTo') {
        // fromTo has two objects: from vars and to vars
        tween.fromVars = parseObjectLiteral(firstObjMatch.obj);
        const secondObjMatch = extractObjectLiteral(code, firstObjMatch.endIndex + 1);
        if (secondObjMatch) {
            tween.toVars = parseObjectLiteral(secondObjMatch.obj);
        }
    } else if (type === 'from') {
        tween.fromVars = parseObjectLiteral(firstObjMatch.obj);
        tween.toVars = {}; // Will animate to current state
    } else {
        tween.toVars = parseObjectLiteral(firstObjMatch.obj);
    }

    // Extract special properties from vars
    const vars = type === 'fromTo' ? tween.toVars : (type === 'from' ? tween.fromVars : tween.toVars);
    if (vars) {
        if ('duration' in vars) {
            tween.duration = parseNumber(String(vars.duration), 0.5);
            delete vars.duration;
        }
        if ('delay' in vars) {
            tween.delay = parseNumber(String(vars.delay), 0);
            delete vars.delay;
        }
        if ('ease' in vars) {
            tween.ease = String(vars.ease);
            delete vars.ease;
        }
        if ('repeat' in vars) {
            tween.repeat = parseNumber(String(vars.repeat), 0);
            delete vars.repeat;
        }
        if ('yoyo' in vars) {
            tween.yoyo = vars.yoyo === true || vars.yoyo === 'true';
            delete vars.yoyo;
        }
        if ('stagger' in vars) {
            const staggerVal = vars.stagger;
            if (typeof staggerVal === 'number') {
                tween.stagger = staggerVal;
            } else if (typeof staggerVal === 'object') {
                tween.stagger = staggerVal as StaggerConfig;
            }
            delete vars.stagger;
        }
    }

    // Check for ScrollTrigger
    if (/scrollTrigger/i.test(code)) {
        tween.scrollTrigger = parseScrollTrigger(code);
    }

    return tween;
}

/**
 * Parse ScrollTrigger configuration
 */
function parseScrollTrigger(code: string): ScrollTriggerConfig | null {
    const scrollTriggerMatch = /scrollTrigger\s*:\s*(\{[^}]+\})/i.exec(code);
    if (!scrollTriggerMatch) return null;

    const config: ScrollTriggerConfig = {
        trigger: '',
        start: 'top center',
        end: 'bottom center',
        scrub: false,
        pin: false,
        markers: false,
        toggleActions: 'play none none none',
        toggleClass: null,
    };

    const objStr = scrollTriggerMatch[1];
    const props = parseObjectLiteral(objStr);

    if (props.trigger) config.trigger = String(props.trigger);
    if (props.start) config.start = String(props.start);
    if (props.end) config.end = String(props.end);
    if (props.scrub !== undefined) {
        config.scrub = props.scrub === true || (typeof props.scrub === 'number' ? props.scrub : false);
    }
    if (props.pin !== undefined) {
        config.pin = typeof props.pin === 'string' ? props.pin : props.pin === true;
    }
    if (props.markers !== undefined) config.markers = props.markers === true;
    if (props.toggleActions) config.toggleActions = String(props.toggleActions);
    if (props.toggleClass) config.toggleClass = String(props.toggleClass);

    return config;
}

/**
 * Parse GSAP timeline
 */
function parseGSAPTimeline(code: string): GSAPTimeline | null {
    const timeline: GSAPTimeline = {
        id: generateId(),
        name: 'timeline',
        tweens: [],
        defaults: {},
        repeat: 0,
        repeatDelay: 0,
        yoyo: false,
        paused: false,
        labels: {},
        scrollTrigger: null,
    };

    // Extract timeline options
    const timelineMatch = /gsap\.timeline\s*\(\s*(\{[^}]*\})?\s*\)/i.exec(code);
    if (timelineMatch && timelineMatch[1]) {
        const opts = parseObjectLiteral(timelineMatch[1]);
        if (opts.repeat !== undefined) timeline.repeat = parseNumber(String(opts.repeat), 0);
        if (opts.repeatDelay !== undefined) timeline.repeatDelay = parseNumber(String(opts.repeatDelay), 0);
        if (opts.yoyo !== undefined) timeline.yoyo = opts.yoyo === true;
        if (opts.paused !== undefined) timeline.paused = opts.paused === true;
        if (opts.defaults && typeof opts.defaults === 'object') {
            timeline.defaults = opts.defaults as Partial<GSAPTween>;
        }
    }

    // Extract chained method calls (.to, .from, .fromTo, .set)
    const chainRegex = /\.(to|from|fromTo|set)\s*\(\s*([^)]+(?:\{[^}]*\}[^)]*)?)\s*\)/gi;
    let match;

    while ((match = chainRegex.exec(code)) !== null) {
        const type = match[1].toLowerCase() as 'to' | 'from' | 'fromTo' | 'set';
        const args = match[2];
        const tween = parseGSAPTween(args, type);

        if (tween) {
            // Apply timeline defaults
            if (timeline.defaults.duration !== undefined && tween.duration === 0.5) {
                tween.duration = timeline.defaults.duration as number;
            }
            if (timeline.defaults.ease && tween.ease === 'power1.out') {
                tween.ease = timeline.defaults.ease as string;
            }

            // Check for position parameter (at end of args)
            const posMatch = /,\s*["']?([<>=+-\d.]+)["']?\s*$/.exec(args);
            if (posMatch) {
                tween.position = posMatch[1];
            }

            timeline.tweens.push(tween);
        }
    }

    // Check for ScrollTrigger on timeline
    if (/scrollTrigger/i.test(code)) {
        timeline.scrollTrigger = parseScrollTrigger(code);
    }

    // Extract labels
    const labelRegex = /\.addLabel\s*\(\s*["'](\w+)["']\s*(?:,\s*([\d.]+))?\s*\)/gi;
    while ((match = labelRegex.exec(code)) !== null) {
        timeline.labels[match[1]] = parseFloat(match[2] || '0');
    }

    return timeline;
}

// ============================================================================
// MAIN PARSER
// ============================================================================

/**
 * Parse GSAP JavaScript code and extract all animations
 */
export function parseGSAPCode(jsCode: string): ParsedGSAPAnimation {
    const result: ParsedGSAPAnimation = {
        timelines: [],
        standaloneTweens: [],
        scrollTriggers: [],
        detectedTargets: [],
        totalDuration: 0,
        complexity: 'simple',
    };

    // Clean the code (remove comments, normalize whitespace)
    const cleanCode = jsCode
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/\s+/g, ' ');

    // 1. Parse timelines
    const timelineRegex = /(?:const|let|var)?\s*\w*\s*=?\s*gsap\.timeline\s*\([^)]*\)[^;]*/gi;
    let match;

    while ((match = timelineRegex.exec(cleanCode)) !== null) {
        const timeline = parseGSAPTimeline(match[0]);
        if (timeline && timeline.tweens.length > 0) {
            result.timelines.push(timeline);

            // Extract targets
            timeline.tweens.forEach(tween => {
                tween.targets.forEach(target => {
                    if (!result.detectedTargets.includes(target)) {
                        result.detectedTargets.push(target);
                    }
                });
            });

            if (timeline.scrollTrigger) {
                result.scrollTriggers.push(timeline.scrollTrigger);
            }
        }
    }

    // 2. Parse standalone tweens (not part of timeline)
    const tweenTypes = ['to', 'from', 'fromTo', 'set'];

    for (const type of tweenTypes) {
        const tweenRegex = new RegExp(`gsap\\.${type}\\s*\\([^)]+(?:\\{[^}]*\\}[^)]*)+\\)`, 'gi');

        while ((match = tweenRegex.exec(cleanCode)) !== null) {
            // Skip if this is part of a timeline chain
            if (/\.timeline\s*\([^)]*\)[^;]*/.test(cleanCode.substring(0, match.index + 100))) {
                continue;
            }

            const tween = parseGSAPTween(match[0], type as 'to' | 'from' | 'fromTo' | 'set');
            if (tween) {
                result.standaloneTweens.push(tween);

                // Extract targets
                tween.targets.forEach(target => {
                    if (!result.detectedTargets.includes(target)) {
                        result.detectedTargets.push(target);
                    }
                });

                if (tween.scrollTrigger) {
                    result.scrollTriggers.push(tween.scrollTrigger);
                }
            }
        }
    }

    // 3. Calculate total duration
    let maxDuration = 0;

    for (const timeline of result.timelines) {
        let tlDuration = 0;
        for (const tween of timeline.tweens) {
            tlDuration += tween.duration + tween.delay;
        }
        maxDuration = Math.max(maxDuration, tlDuration);
    }

    for (const tween of result.standaloneTweens) {
        maxDuration = Math.max(maxDuration, tween.duration + tween.delay);
    }

    result.totalDuration = maxDuration;

    // 4. Determine complexity
    const totalTweens = result.standaloneTweens.length +
        result.timelines.reduce((acc, tl) => acc + tl.tweens.length, 0);

    if (totalTweens <= 3 && result.scrollTriggers.length === 0) {
        result.complexity = 'simple';
    } else if (totalTweens <= 10 || result.scrollTriggers.length <= 2) {
        result.complexity = 'moderate';
    } else {
        result.complexity = 'complex';
    }

    return result;
}

// ============================================================================
// JQUERY ANIMATION PARSER
// ============================================================================

export interface JQueryAnimation {
    id: string;
    selector: string;
    properties: AnimationVars;
    duration: number;
    easing: string;
    queue: boolean;
}

/**
 * Parse jQuery .animate() calls
 */
export function parseJQueryAnimations(jsCode: string): JQueryAnimation[] {
    const animations: JQueryAnimation[] = [];

    // Match $("selector").animate({...}, duration, easing)
    const animateRegex = /\$\s*\(\s*["']([^"']+)["']\s*\)\s*\.\s*animate\s*\(\s*(\{[^}]+\})\s*(?:,\s*(\d+))?\s*(?:,\s*["'](\w+)["'])?\s*\)/gi;
    let match;

    while ((match = animateRegex.exec(jsCode)) !== null) {
        const animation: JQueryAnimation = {
            id: 'jquery_' + Math.random().toString(36).substring(2, 11),
            selector: match[1],
            properties: parseObjectLiteral(match[2]),
            duration: match[3] ? parseInt(match[3]) : 400,
            easing: match[4] || 'swing',
            queue: true,
        };

        animations.push(animation);
    }

    // Also match jQuery shorthand methods
    const shorthandMethods = ['fadeIn', 'fadeOut', 'fadeToggle', 'slideUp', 'slideDown', 'slideToggle', 'show', 'hide', 'toggle'];

    for (const method of shorthandMethods) {
        const shorthandRegex = new RegExp(`\\$\\s*\\(\\s*["']([^"']+)["']\\s*\\)\\s*\\.\\s*${method}\\s*\\(\\s*(?:(\\d+))?\\s*\\)`, 'gi');

        while ((match = shorthandRegex.exec(jsCode)) !== null) {
            const animation: JQueryAnimation = {
                id: 'jquery_' + Math.random().toString(36).substring(2, 11),
                selector: match[1],
                properties: getShorthandProperties(method),
                duration: match[2] ? parseInt(match[2]) : 400,
                easing: 'swing',
                queue: true,
            };

            animations.push(animation);
        }
    }

    return animations;
}

function getShorthandProperties(method: string): AnimationVars {
    switch (method) {
        case 'fadeIn':
            return { opacity: 1 };
        case 'fadeOut':
            return { opacity: 0 };
        case 'fadeToggle':
            return { opacity: 'toggle' as unknown as number };
        case 'slideUp':
            return { height: 0, opacity: 0 };
        case 'slideDown':
            return { height: 'auto' as unknown as number, opacity: 1 };
        case 'slideToggle':
            return { height: 'toggle' as unknown as number };
        case 'show':
            return { opacity: 1, width: 'auto' as unknown as number, height: 'auto' as unknown as number };
        case 'hide':
            return { opacity: 0, width: 0, height: 0 };
        case 'toggle':
            return { opacity: 'toggle' as unknown as number };
        default:
            return {};
    }
}

// ============================================================================
// CSS ANIMATION PARSER (Enhanced)
// ============================================================================

export interface ParsedCSSAnimation {
    name: string;
    duration: number;
    delay: number;
    iterationCount: number | 'infinite';
    direction: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
    fillMode: 'none' | 'forwards' | 'backwards' | 'both';
    timingFunction: string;
    keyframes: {
        offset: number; // 0 to 1
        properties: AnimationVars;
    }[];
}

/**
 * Parse CSS @keyframes into structured format
 */
export function parseCSSKeyframes(css: string): ParsedCSSAnimation[] {
    const animations: ParsedCSSAnimation[] = [];

    // Extract @keyframes
    const keyframesRegex = /@keyframes\s+([a-zA-Z0-9_-]+)\s*\{([\s\S]*?)\}\s*\}/gi;
    let match;

    while ((match = keyframesRegex.exec(css)) !== null) {
        const name = match[1];
        const content = match[2];

        const animation: ParsedCSSAnimation = {
            name,
            duration: 1,
            delay: 0,
            iterationCount: 1,
            direction: 'normal',
            fillMode: 'none',
            timingFunction: 'ease',
            keyframes: [],
        };

        // Parse keyframe steps
        const stepRegex = /([\d.]+%|from|to)\s*\{([^}]+)\}/gi;
        let stepMatch;

        while ((stepMatch = stepRegex.exec(content)) !== null) {
            const selector = stepMatch[1].toLowerCase();
            const propsStr = stepMatch[2];

            let offset: number;
            if (selector === 'from') {
                offset = 0;
            } else if (selector === 'to') {
                offset = 1;
            } else {
                offset = parseFloat(selector) / 100;
            }

            const properties: AnimationVars = {};
            propsStr.split(';').forEach(prop => {
                const colonIndex = prop.indexOf(':');
                if (colonIndex > 0) {
                    const key = prop.substring(0, colonIndex).trim();
                    const value = prop.substring(colonIndex + 1).trim();
                    if (key && value) {
                        // Convert CSS property names to camelCase
                        const camelKey = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
                        properties[camelKey] = value;
                    }
                }
            });

            animation.keyframes.push({ offset, properties });
        }

        // Sort keyframes by offset
        animation.keyframes.sort((a, b) => a.offset - b.offset);

        if (animation.keyframes.length > 0) {
            animations.push(animation);
        }
    }

    // Find animation usage and extract timing info
    const usageRegex = /animation\s*:\s*([^;]+)/gi;
    while ((match = usageRegex.exec(css)) !== null) {
        const value = match[1].trim();
        const parts = value.split(/\s+/);

        // Find matching keyframe animation
        const animName = parts.find(p => animations.some(a => a.name === p));
        if (animName) {
            const anim = animations.find(a => a.name === animName);
            if (anim) {
                // Parse duration (e.g., "1s", "500ms")
                const durationPart = parts.find(p => /^[\d.]+m?s$/.test(p));
                if (durationPart) {
                    anim.duration = durationPart.endsWith('ms')
                        ? parseFloat(durationPart) / 1000
                        : parseFloat(durationPart);
                }

                // Parse delay
                const delayPart = parts.filter(p => /^[\d.]+m?s$/.test(p))[1];
                if (delayPart) {
                    anim.delay = delayPart.endsWith('ms')
                        ? parseFloat(delayPart) / 1000
                        : parseFloat(delayPart);
                }

                // Parse iteration count
                if (parts.includes('infinite')) {
                    anim.iterationCount = 'infinite';
                } else {
                    const countPart = parts.find(p => /^\d+$/.test(p));
                    if (countPart) {
                        anim.iterationCount = parseInt(countPart);
                    }
                }

                // Parse direction
                const directions = ['normal', 'reverse', 'alternate', 'alternate-reverse'];
                const dirPart = parts.find(p => directions.includes(p));
                if (dirPart) {
                    anim.direction = dirPart as ParsedCSSAnimation['direction'];
                }

                // Parse fill mode
                const fillModes = ['none', 'forwards', 'backwards', 'both'];
                const fillPart = parts.find(p => fillModes.includes(p));
                if (fillPart) {
                    anim.fillMode = fillPart as ParsedCSSAnimation['fillMode'];
                }

                // Parse timing function
                const easings = ['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out'];
                const easePart = parts.find(p => easings.includes(p));
                if (easePart) {
                    anim.timingFunction = easePart;
                }
            }
        }
    }

    return animations;
}
