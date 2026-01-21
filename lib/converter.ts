import * as cheerio from 'cheerio';
import type { AnyNode, Element as DomElement } from 'domhandler';
import {
    bundleAnimations,
    generateAnimationEmbed,
    generateAnimationScript,
    AnimationBundle
} from './animation-parser';

// Import the groundbreaking Universal Animation Translator
import {
    UniversalAnimationTranslator,
    TranslationOutput,
    TranslationExporter,
} from './universal-animation-translator';

export interface WebflowOutput {
    success: boolean;
    json: string;
    elementCount?: number;
    error?: string;
    animationBundle?: AnimationBundle;
    hasAnimations: boolean;
    // New: Native IX2 translation data
    ix2Translation?: TranslationOutput;
    nativeWebflowJson?: string;
    translationReport?: string;
}

interface WebflowNode {
    _id: string;
    tag: string;
    classes: string[];
    children: WebflowNode[];
    type: string;
    data: {
        text?: string;
        [key: string]: unknown;
    };
}

// Generate a random ID
const generateId = () => Math.random().toString(36).substring(2, 11);

export async function convertToWebflow(files: FileList): Promise<WebflowOutput> {
    try {
        let indexHtml = "";
        let cssContent = "";
        let jsContent = "";

        // 1. Read Files - Now including JS
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const content = await file.text();

            if (file.name.endsWith('.html')) {
                if (file.name === 'index.html' || indexHtml === "") {
                    indexHtml = content;
                }
            } else if (file.name.endsWith('.css')) {
                cssContent += content + "\n";
            } else if (file.name.endsWith('.js') && !file.name.includes('.min.')) {
                jsContent += content + "\n";
            }
        }

        // Also extract inline styles and scripts from HTML
        const $ = cheerio.load(indexHtml);

        // Extract inline <style> tags
        $('style').each((_, el) => {
            cssContent += $(el).html() + "\n";
        });

        // Extract inline <script> tags (non-external)
        $('script:not([src])').each((_, el) => {
            jsContent += $(el).html() + "\n";
        });

        if (!indexHtml) {
            throw new Error("No HTML file found. Please upload a folder containing an index.html file.");
        }

        // 2. Parse & Bundle Animations
        const animationBundle = bundleAnimations(indexHtml, cssContent, jsContent);

        const hasAnimations =
            animationBundle.keyframes.length > 0 ||
            animationBundle.cssAnimations.length > 0 ||
            animationBundle.hoverAnimations.length > 0 ||
            animationBundle.scrollAnimations.length > 0 ||
            animationBundle.jsAnimations.length > 0;

        // 3. Parse HTML Structure
        const nodes: WebflowNode[] = [];

        const traverse = (element: AnyNode): WebflowNode | null => {
            if (element.type === 'text') {
                return null;
            }

            if (element.type === 'tag') {
                const el = element as DomElement;
                const tagName = el.name;

                // Skip script and style tags
                if (['script', 'style', 'link', 'meta', 'head', 'html'].includes(tagName)) {
                    return null;
                }

                const id = generateId();
                const classes: string[] = [];

                const classAttr = $(el).attr('class');
                if (classAttr) {
                    classAttr.split(/\s+/).forEach(cls => {
                        if (cls) classes.push(cls);
                    });
                }

                const children: WebflowNode[] = [];

                if (el.children) {
                    el.children.forEach((child) => {
                        if (child.type === 'text') {
                            const text = $(child).text().trim();
                            if (text) {
                                children.push({
                                    _id: generateId(),
                                    tag: "span",
                                    type: "TextBlock",
                                    classes: [],
                                    children: [],
                                    data: { text: text }
                                });
                            }
                        } else {
                            const childNode = traverse(child);
                            if (childNode) children.push(childNode);
                        }
                    });
                }

                // Get inline styles
                const inlineStyle = $(el).attr('style') || '';

                // Get data attributes (important for animations like AOS)
                const dataAttrs: Record<string, string> = {};
                Object.entries(el.attribs || {}).forEach(([key, value]) => {
                    if (key.startsWith('data-')) {
                        dataAttrs[key] = value;
                    }
                });

                return {
                    _id: id,
                    tag: tagName,
                    type: "Block",
                    classes: classes,
                    children: children,
                    data: {
                        style: inlineStyle,
                        attributes: dataAttrs
                    }
                };
            }
            return null;
        };

        $('body').children().each((_, elem) => {
            const node = traverse(elem);
            if (node) nodes.push(node);
        });

        // 4. Generate Animation CSS
        const animationCSS = generateAnimationEmbed(animationBundle);

        // 5. Generate Animation Scripts
        const animationScripts = generateAnimationScript(animationBundle);

        // 6. Construct Final Webflow-Compatible Output
        // Using Custom Code Embed with FULL animation preservation
        const fullHTML = $('body').html() || '';

        // 7. NEW: Run the Universal Animation Translator for native IX2 output
        const translator = new UniversalAnimationTranslator({
            preserveOriginalCode: true,
            includeScrollAnimations: true,
            includeHoverStates: true,
            generateFallbacks: true,
        });

        const ix2Translation = await translator.translate({
            html: fullHTML,
            css: cssContent,
            js: jsContent,
        });

        // Generate native Webflow paste JSON and report
        let nativeWebflowJson = '';
        let translationReport = '';

        if (ix2Translation.success) {
            const exporter = new TranslationExporter(ix2Translation);
            nativeWebflowJson = exporter.toWebflowPaste();
            translationReport = exporter.toReport();
        }

        const webflowEmbed = {
            type: "HtmlEmbed",
            data: {
                embed: {
                    // Full animation-preserved output
                    code: `
<!-- Roflow Converted - Animation Preserved -->
<style>
/* === ORIGINAL CSS === */
${cssContent}

/* === ANIMATION SYSTEM === */
${animationCSS}
</style>

<!-- HTML Content -->
<div class="roflow-container">
${fullHTML}
</div>

${animationScripts}
`.trim()
                }
            },
            meta: {
                generator: "Roflow v3.0 (Universal Animation Translator - World's First GSAP/jQuery to Webflow Native Converter)",
                animations: {
                    keyframes: animationBundle.keyframes.length,
                    cssAnimations: animationBundle.cssAnimations.length,
                    hoverStates: animationBundle.hoverAnimations.length,
                    scrollAnimations: animationBundle.scrollAnimations.length,
                    jsLibraries: animationBundle.jsAnimations.map(a => a.library),
                    // New: IX2 translation stats
                    ix2Events: ix2Translation.success ? ix2Translation.stats.eventCount : 0,
                    ix2ActionLists: ix2Translation.success ? ix2Translation.stats.actionListCount : 0,
                    translationQuality: ix2Translation.success ? ix2Translation.stats.translationQuality : 0,
                }
            }
        };

        // Calculate element count
        const countElements = (nodeList: WebflowNode[]): number => {
            let count = nodeList.length;
            for (const node of nodeList) {
                count += countElements(node.children);
            }
            return count;
        };

        return {
            success: true,
            json: JSON.stringify(webflowEmbed, null, 2),
            elementCount: countElements(nodes),
            animationBundle,
            hasAnimations,
            // New: Native IX2 translation data from the groundbreaking Universal Animation Translator
            ix2Translation,
            nativeWebflowJson,
            translationReport,
        };
    } catch (e: unknown) {
        const error = e as Error;
        return {
            success: false,
            json: "",
            error: error.message,
            hasAnimations: false
        };
    }
}
