// Animation Parser - Extracts and preserves all CSS & JS animations
// Browser-compatible version (no Node.js dependencies)

export interface KeyframeAnimation {
    name: string;
    keyframes: {
        selector: string; // "0%", "50%", "100%", "from", "to"
        properties: Record<string, string>;
    }[];
}

export interface CSSAnimation {
    selector: string;
    animation: string | null;
    animationName: string | null;
    animationDuration: string | null;
    animationTimingFunction: string | null;
    animationDelay: string | null;
    animationIterationCount: string | null;
    animationDirection: string | null;
    animationFillMode: string | null;
    animationPlayState: string | null;
    transition: string | null;
    transform: string | null;
    transformOrigin: string | null;
}

export interface HoverAnimation {
    baseSelector: string;
    hoverStyles: Record<string, string>;
    transition: string | null;
}

export interface ScrollAnimation {
    type: "aos" | "gsap-scrolltrigger" | "intersection-observer" | "custom";
    elements: {
        selector: string;
        attributes: Record<string, string>;
    }[];
}

export interface JSAnimation {
    library: "gsap" | "anime" | "motion" | "lottie" | "vanilla" | "unknown";
    code: string;
    targets: string[];
}

export interface AnimationBundle {
    keyframes: KeyframeAnimation[];
    cssAnimations: CSSAnimation[];
    hoverAnimations: HoverAnimation[];
    scrollAnimations: ScrollAnimation[];
    jsAnimations: JSAnimation[];
    rawCSS: string;
    rawJS: string;
}

// Animation property names to detect
const ANIMATION_PROPERTIES = [
    "animation",
    "animation-name",
    "animation-duration",
    "animation-timing-function",
    "animation-delay",
    "animation-iteration-count",
    "animation-direction",
    "animation-fill-mode",
    "animation-play-state",
    "transition",
    "transform",
    "transform-origin",
    "opacity",
    "translate",
    "rotate",
    "scale",
];

// Detect animation libraries in JS
const ANIMATION_LIBRARY_PATTERNS: Record<string, RegExp[]> = {
    gsap: [/gsap\./gi, /TweenMax/gi, /TweenLite/gi, /TimelineMax/gi, /TimelineLite/gi, /ScrollTrigger/gi],
    anime: [/anime\(/gi, /anime\.timeline/gi],
    motion: [/motion\./gi, /useAnimation/gi, /framer-motion/gi],
    lottie: [/lottie\./gi, /bodymovin/gi, /lottie-web/gi],
    aos: [/AOS\.init/gi, /data-aos/gi],
};

export function parseKeyframes(css: string): KeyframeAnimation[] {
    const keyframes: KeyframeAnimation[] = [];

    // Regex to match @keyframes blocks
    const keyframeRegex = /@keyframes\s+([a-zA-Z0-9_-]+)\s*\{([\s\S]*?)\}\s*\}/gi;
    let match;

    while ((match = keyframeRegex.exec(css)) !== null) {
        const name = match[1];
        const content = match[2];

        // Parse individual keyframe steps
        const stepRegex = /([\d%]+|from|to)\s*\{([^}]+)\}/gi;
        let stepMatch;
        const frames: KeyframeAnimation["keyframes"] = [];

        while ((stepMatch = stepRegex.exec(content)) !== null) {
            const selector = stepMatch[1];
            const propsStr = stepMatch[2];
            const properties: Record<string, string> = {};

            // Parse each property
            propsStr.split(";").forEach((prop) => {
                const colonIndex = prop.indexOf(":");
                if (colonIndex > 0) {
                    const key = prop.substring(0, colonIndex).trim();
                    const value = prop.substring(colonIndex + 1).trim();
                    if (key && value) {
                        properties[key] = value;
                    }
                }
            });

            frames.push({ selector, properties });
        }

        if (frames.length > 0) {
            keyframes.push({ name, keyframes: frames });
        }
    }

    return keyframes;
}

// Browser-compatible CSS rule parser using regex
function parseCSS(css: string): { selector: string; properties: Record<string, string> }[] {
    const rules: { selector: string; properties: Record<string, string> }[] = [];

    // Remove comments
    const cleanCSS = css.replace(/\/\*[\s\S]*?\*\//g, "");

    // Match CSS rules (excluding @keyframes, @media, etc.)
    const ruleRegex = /([^{}@]+)\s*\{([^{}]+)\}/g;
    let match;

    while ((match = ruleRegex.exec(cleanCSS)) !== null) {
        const selector = match[1].trim();
        const propsStr = match[2];

        // Skip if selector looks like a keyframe percentage
        if (/^[\d%]+$/.test(selector) || selector === "from" || selector === "to") {
            continue;
        }

        const properties: Record<string, string> = {};

        propsStr.split(";").forEach((prop) => {
            const colonIndex = prop.indexOf(":");
            if (colonIndex > 0) {
                const key = prop.substring(0, colonIndex).trim();
                const value = prop.substring(colonIndex + 1).trim();
                if (key && value) {
                    properties[key] = value;
                }
            }
        });

        if (Object.keys(properties).length > 0) {
            rules.push({ selector, properties });
        }
    }

    return rules;
}

export function parseCSSAnimations(css: string): CSSAnimation[] {
    const animations: CSSAnimation[] = [];
    const rules = parseCSS(css);

    for (const rule of rules) {
        const animProps: Partial<CSSAnimation> = {
            selector: rule.selector,
        };

        let hasAnimation = false;

        for (const [prop, value] of Object.entries(rule.properties)) {
            const propLower = prop.toLowerCase();

            if (ANIMATION_PROPERTIES.includes(propLower)) {
                hasAnimation = true;

                switch (propLower) {
                    case "animation":
                        animProps.animation = value;
                        break;
                    case "animation-name":
                        animProps.animationName = value;
                        break;
                    case "animation-duration":
                        animProps.animationDuration = value;
                        break;
                    case "animation-timing-function":
                        animProps.animationTimingFunction = value;
                        break;
                    case "animation-delay":
                        animProps.animationDelay = value;
                        break;
                    case "animation-iteration-count":
                        animProps.animationIterationCount = value;
                        break;
                    case "animation-direction":
                        animProps.animationDirection = value;
                        break;
                    case "animation-fill-mode":
                        animProps.animationFillMode = value;
                        break;
                    case "animation-play-state":
                        animProps.animationPlayState = value;
                        break;
                    case "transition":
                        animProps.transition = value;
                        break;
                    case "transform":
                        animProps.transform = value;
                        break;
                    case "transform-origin":
                        animProps.transformOrigin = value;
                        break;
                }
            }
        }

        if (hasAnimation) {
            animations.push(animProps as CSSAnimation);
        }
    }

    return animations;
}

export function parseHoverAnimations(css: string): HoverAnimation[] {
    const hoverAnimations: HoverAnimation[] = [];

    // Match :hover, :focus, :active pseudo-classes
    const hoverRegex = /([^{]+):hover\s*\{([^}]+)\}/gi;
    let match;

    while ((match = hoverRegex.exec(css)) !== null) {
        const baseSelector = match[1].trim();
        const propsStr = match[2];
        const hoverStyles: Record<string, string> = {};
        let transition: string | null = null;

        propsStr.split(";").forEach((prop) => {
            const colonIndex = prop.indexOf(":");
            if (colonIndex > 0) {
                const key = prop.substring(0, colonIndex).trim();
                const value = prop.substring(colonIndex + 1).trim();
                if (key && value) {
                    if (key === "transition") {
                        transition = value;
                    } else {
                        hoverStyles[key] = value;
                    }
                }
            }
        });

        if (Object.keys(hoverStyles).length > 0) {
            hoverAnimations.push({ baseSelector, hoverStyles, transition });
        }
    }

    return hoverAnimations;
}

export function detectScrollAnimations(html: string, js: string): ScrollAnimation[] {
    const scrollAnimations: ScrollAnimation[] = [];

    // Detect AOS (Animate On Scroll)
    const aosElements: ScrollAnimation["elements"] = [];
    const aosRegex = /data-aos=["']([^"']+)["']/gi;
    let match;

    while ((match = aosRegex.exec(html)) !== null) {
        aosElements.push({
            selector: `[data-aos="${match[1]}"]`,
            attributes: { "data-aos": match[1] },
        });
    }

    if (aosElements.length > 0) {
        scrollAnimations.push({ type: "aos", elements: aosElements });
    }

    // Detect GSAP ScrollTrigger
    if (/ScrollTrigger/i.test(js)) {
        scrollAnimations.push({
            type: "gsap-scrolltrigger",
            elements: [{ selector: "*", attributes: { note: "GSAP ScrollTrigger detected" } }],
        });
    }

    // Detect Intersection Observer
    if (/IntersectionObserver/i.test(js)) {
        scrollAnimations.push({
            type: "intersection-observer",
            elements: [{ selector: "*", attributes: { note: "IntersectionObserver detected" } }],
        });
    }

    return scrollAnimations;
}

export function detectJSAnimations(js: string): JSAnimation[] {
    const jsAnimations: JSAnimation[] = [];
    const detectedLibraries = new Set<string>();

    for (const [library, patterns] of Object.entries(ANIMATION_LIBRARY_PATTERNS)) {
        for (const pattern of patterns) {
            // Reset regex lastIndex
            pattern.lastIndex = 0;
            if (pattern.test(js)) {
                detectedLibraries.add(library);
                break;
            }
        }
    }

    for (const library of detectedLibraries) {
        const snippets = extractAnimationSnippets(js, library as JSAnimation["library"]);

        jsAnimations.push({
            library: library as JSAnimation["library"],
            code: snippets.join("\n"),
            targets: extractAnimationTargets(js),
        });
    }

    // Detect vanilla JS animations
    if (/\.animate\s*\(/i.test(js) || /requestAnimationFrame/i.test(js)) {
        if (!detectedLibraries.has("vanilla")) {
            jsAnimations.push({
                library: "vanilla",
                code: "",
                targets: extractAnimationTargets(js),
            });
        }
    }

    return jsAnimations;
}

function extractAnimationSnippets(js: string, library: string): string[] {
    const snippets: string[] = [];

    switch (library) {
        case "gsap": {
            const gsapRegex = /gsap\.(to|from|fromTo|set|timeline)\s*\([^)]*\)/gi;
            let match;
            while ((match = gsapRegex.exec(js)) !== null) {
                snippets.push(match[0]);
            }
            break;
        }
        case "anime": {
            const animeRegex = /anime\s*\(\{[\s\S]*?\}\)/gi;
            let match;
            while ((match = animeRegex.exec(js)) !== null) {
                snippets.push(match[0]);
            }
            break;
        }
    }

    return snippets;
}

function extractAnimationTargets(js: string): string[] {
    const targets: string[] = [];

    // Match common selector patterns
    const selectorRegex = /['"]([#.][a-zA-Z0-9_-]+)['"]/gi;
    let match;

    while ((match = selectorRegex.exec(js)) !== null) {
        targets.push(match[1]);
    }

    return [...new Set(targets)];
}

export function bundleAnimations(
    html: string,
    css: string,
    js: string
): AnimationBundle {
    return {
        keyframes: parseKeyframes(css),
        cssAnimations: parseCSSAnimations(css),
        hoverAnimations: parseHoverAnimations(css),
        scrollAnimations: detectScrollAnimations(html, js),
        jsAnimations: detectJSAnimations(js),
        rawCSS: css,
        rawJS: js,
    };
}

// Generate Webflow-compatible animation embed
export function generateAnimationEmbed(bundle: AnimationBundle): string {
    let output = "";

    // 1. Include all keyframes
    if (bundle.keyframes.length > 0) {
        output += "/* === KEYFRAME ANIMATIONS === */\n";
        for (const kf of bundle.keyframes) {
            output += `@keyframes ${kf.name} {\n`;
            for (const frame of kf.keyframes) {
                output += `  ${frame.selector} {\n`;
                for (const [prop, value] of Object.entries(frame.properties)) {
                    output += `    ${prop}: ${value};\n`;
                }
                output += "  }\n";
            }
            output += "}\n\n";
        }
    }

    // 2. Include animation classes
    if (bundle.cssAnimations.length > 0) {
        output += "/* === CSS ANIMATIONS === */\n";
        for (const anim of bundle.cssAnimations) {
            output += `${anim.selector} {\n`;
            if (anim.animation) output += `  animation: ${anim.animation};\n`;
            if (anim.transition) output += `  transition: ${anim.transition};\n`;
            if (anim.transform) output += `  transform: ${anim.transform};\n`;
            output += "}\n\n";
        }
    }

    // 3. Include hover states
    if (bundle.hoverAnimations.length > 0) {
        output += "/* === HOVER ANIMATIONS === */\n";
        for (const hover of bundle.hoverAnimations) {
            output += `${hover.baseSelector}:hover {\n`;
            for (const [prop, value] of Object.entries(hover.hoverStyles)) {
                output += `  ${prop}: ${value};\n`;
            }
            if (hover.transition) output += `  transition: ${hover.transition};\n`;
            output += "}\n\n";
        }
    }

    return output;
}

// Generate JS animation script
export function generateAnimationScript(bundle: AnimationBundle): string {
    let script = "";

    // Include AOS initialization if detected
    if (bundle.scrollAnimations.some((s) => s.type === "aos")) {
        script += `
<!-- AOS Library -->
<link href="https://unpkg.com/aos@2.3.4/dist/aos.css" rel="stylesheet">
<script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
<script>AOS.init({ duration: 800, once: true });</script>
`;
    }

    // Include GSAP if detected
    if (bundle.jsAnimations.some((a) => a.library === "gsap")) {
        script += `
<!-- GSAP Library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js"></script>
`;
    }

    // Include Anime.js if detected
    if (bundle.jsAnimations.some((a) => a.library === "anime")) {
        script += `
<!-- Anime.js Library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js"></script>
`;
    }

    // Include Lottie if detected
    if (bundle.jsAnimations.some((a) => a.library === "lottie")) {
        script += `
<!-- Lottie Library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js"></script>
`;
    }

    // Include original JS code
    if (bundle.rawJS.trim()) {
        script += `
<!-- Original Animation Scripts -->
<script>
${bundle.rawJS}
</script>
`;
    }

    return script;
}
