/**
 * Webflow XscpData Generator - Native Clipboard Format Builder
 *
 * Generates the @webflow/XscpData format that can be directly pasted into
 * Webflow Designer. This is the culmination of the groundbreaking animation
 * translation system - producing output that Webflow treats as native components.
 *
 * Key Innovation: First-ever implementation of programmatic XscpData generation
 * with full IX2 interaction embedding.
 */

import type { IX2Data, IX2Event, IX2ActionList } from './ix2-generator';

// ============================================================================
// XSCPDATA TYPE DEFINITIONS
// ============================================================================

export interface XscpData {
    type: '@webflow/XscpData';
    payload: {
        nodes: XscpNode[];
        styles: XscpStyle[];
        assets: XscpAsset[];
        ix1: unknown[];
        ix2: {
            interactions: XscpInteraction[];
            events: Record<string, IX2Event>;
            actionLists: Record<string, IX2ActionList>;
        };
    };
    meta: XscpMeta;
}

export interface XscpNode {
    _id: string;
    type: XscpNodeType;
    tag: string;
    classes: string[];
    children: string[];
    data: XscpNodeData;
}

export type XscpNodeType =
    | 'Block'
    | 'Section'
    | 'Container'
    | 'Grid'
    | 'Row'
    | 'Column'
    | 'Heading'
    | 'Paragraph'
    | 'TextBlock'
    | 'Link'
    | 'LinkBlock'
    | 'Button'
    | 'Image'
    | 'Video'
    | 'HtmlEmbed'
    | 'FormWrapper'
    | 'FormForm'
    | 'FormInput'
    | 'FormButton'
    | 'FormTextarea'
    | 'FormSelect'
    | 'FormCheckbox'
    | 'FormRadio'
    | 'List'
    | 'ListItem'
    | 'NavbarWrapper'
    | 'NavbarContainer'
    | 'NavbarBrand'
    | 'NavbarMenu'
    | 'NavbarLink'
    | 'SliderWrapper'
    | 'SliderMask'
    | 'SliderSlide'
    | 'TabsWrapper'
    | 'TabsMenu'
    | 'TabsLink'
    | 'TabsContent'
    | 'TabsPane'
    | 'Dropdown'
    | 'DropdownToggle'
    | 'DropdownList'
    | 'DropdownLink'
    | 'LightboxWrapper'
    | 'LightboxLink';

export interface XscpNodeData {
    text?: string;
    tag?: string;
    xattr?: XscpAttribute[];
    attr?: {
        id?: string;
        href?: string;
        src?: string;
        alt?: string;
        [key: string]: unknown;
    };
    style?: Record<string, string>;
    link?: {
        url?: string;
        target?: string;
    };
    embed?: {
        code?: string;
    };
    search?: {
        exclude?: boolean;
    };
    visibility?: {
        conditions?: unknown[];
    };
    displayName?: string;
    devlink?: {
        runtimeProps?: unknown;
    };
}

export interface XscpAttribute {
    name: string;
    value: string;
}

export interface XscpStyle {
    _id: string;
    type: 'class' | 'combo';
    name: string;
    namespace?: string;
    comb?: string;
    styleLess: string;
    children?: string[];
    selector?: string;
    fake?: boolean;
}

export interface XscpAsset {
    _id: string;
    type: 'image' | 'video' | 'document';
    name: string;
    url: string;
    width?: number;
    height?: number;
    fileSize?: number;
    mimeType?: string;
}

export interface XscpInteraction {
    id: string;
    interactionTypeId: string;
    eventIds: string[];
    target: {
        selector: string;
        originalId: string;
        appliesTo: string;
    };
    config: unknown;
}

export interface XscpMeta {
    unlinkedSymbolCount: number;
    droppedLinks: number;
    dynBindRemovedCount: number;
    dynListBindRemovedCount: number;
    paginationRemovedCount: number;
    universalBindingsRemovedCount?: number;
    generator: string;
    timestamp: number;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateNodeId(): string {
    // Generate UUID-like ID that Webflow uses
    const chars = 'abcdef0123456789';
    let id = '';
    for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
    id += '-';
    for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
    id += '-';
    for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
    id += '-';
    for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
    id += '-';
    for (let i = 0; i < 12; i++) id += chars[Math.floor(Math.random() * chars.length)];
    return id;
}

function generateStyleId(): string {
    return generateNodeId();
}

function generateInteractionId(): string {
    return 'i-' + Math.random().toString(36).substring(2, 8);
}

// ============================================================================
// CSS TO STYLELESS CONVERTER
// ============================================================================

/**
 * Convert CSS properties object to Webflow's "styleLess" format
 * StyleLess is a semicolon-separated string of CSS properties
 */
function cssToStyleLess(cssObj: Record<string, string>): string {
    const props: string[] = [];

    for (const [key, value] of Object.entries(cssObj)) {
        // Convert camelCase to kebab-case
        const kebabKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        props.push(`${kebabKey}: ${value}`);
    }

    return props.join('; ');
}

/**
 * Parse CSS string to object
 */
function parseInlineStyle(style: string): Record<string, string> {
    const obj: Record<string, string> = {};
    const props = style.split(';');

    for (const prop of props) {
        const colonIndex = prop.indexOf(':');
        if (colonIndex > 0) {
            const key = prop.substring(0, colonIndex).trim();
            const value = prop.substring(colonIndex + 1).trim();
            if (key && value) {
                // Convert kebab-case to camelCase for internal use
                const camelKey = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
                obj[camelKey] = value;
            }
        }
    }

    return obj;
}

// ============================================================================
// HTML TO XSCP NODES CONVERTER
// ============================================================================

/**
 * Map HTML tags to Webflow node types
 */
function tagToNodeType(tag: string, classes: string[]): XscpNodeType {
    const tagLower = tag.toLowerCase();

    // Check for specific class patterns
    const classStr = classes.join(' ').toLowerCase();

    if (classStr.includes('section') || tagLower === 'section') return 'Section';
    if (classStr.includes('container')) return 'Container';
    if (classStr.includes('grid') || tagLower === 'grid') return 'Grid';
    if (classStr.includes('row')) return 'Row';
    if (classStr.includes('column') || classStr.includes('col-')) return 'Column';
    if (classStr.includes('button') || tagLower === 'button') return 'Button';

    switch (tagLower) {
        case 'h1':
        case 'h2':
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
            return 'Heading';
        case 'p':
            return 'Paragraph';
        case 'span':
        case 'label':
            return 'TextBlock';
        case 'a':
            return 'Link';
        case 'img':
            return 'Image';
        case 'video':
            return 'Video';
        case 'ul':
        case 'ol':
            return 'List';
        case 'li':
            return 'ListItem';
        case 'form':
            return 'FormForm';
        case 'input':
            return 'FormInput';
        case 'textarea':
            return 'FormTextarea';
        case 'select':
            return 'FormSelect';
        case 'nav':
            return 'NavbarWrapper';
        case 'header':
        case 'footer':
        case 'main':
        case 'article':
        case 'aside':
        case 'div':
        default:
            return 'Block';
    }
}

// ============================================================================
// XSCPDATA BUILDER
// ============================================================================

export interface XscpDataBuilderOptions {
    includeAnimations?: boolean;
    preserveOriginalCSS?: boolean;
    wrapInContainer?: boolean;
    generatorName?: string;
}

export class XscpDataBuilder {
    private nodes: XscpNode[] = [];
    private styles: XscpStyle[] = [];
    private assets: XscpAsset[] = [];
    private interactions: XscpInteraction[] = [];
    private events: Record<string, IX2Event> = {};
    private actionLists: Record<string, IX2ActionList> = {};
    private styleMap: Map<string, string> = new Map(); // className -> styleId

    private options: Required<XscpDataBuilderOptions>;

    constructor(options: XscpDataBuilderOptions = {}) {
        this.options = {
            includeAnimations: true,
            preserveOriginalCSS: true,
            wrapInContainer: false,
            generatorName: 'Roflow Animation Translator v3.0',
            ...options,
        };
    }

    /**
     * Add a node to the structure
     */
    addNode(
        tag: string,
        options: {
            classes?: string[];
            id?: string;
            text?: string;
            style?: Record<string, string>;
            attributes?: Record<string, string>;
            children?: string[];
            parentId?: string;
        } = {}
    ): string {
        const nodeId = generateNodeId();
        const classes = options.classes || [];

        // Create style entries for each class
        const classIds: string[] = [];
        for (const className of classes) {
            if (!this.styleMap.has(className)) {
                const styleId = generateStyleId();
                this.styleMap.set(className, styleId);

                this.styles.push({
                    _id: styleId,
                    type: 'class',
                    name: className,
                    styleLess: '',
                    fake: false,
                });
            }
            classIds.push(this.styleMap.get(className)!);
        }

        const node: XscpNode = {
            _id: nodeId,
            type: tagToNodeType(tag, classes),
            tag: tag.toLowerCase(),
            classes: classIds,
            children: options.children || [],
            data: {
                search: { exclude: false },
            },
        };

        // Add text content
        if (options.text) {
            node.data.text = options.text;
        }

        // Add ID attribute
        if (options.id) {
            node.data.attr = { ...node.data.attr, id: options.id };
        }

        // Add inline style
        if (options.style && Object.keys(options.style).length > 0) {
            node.data.style = options.style;
        }

        // Add custom attributes (including data-* attributes for animations)
        if (options.attributes) {
            const xattr: XscpAttribute[] = [];
            for (const [name, value] of Object.entries(options.attributes)) {
                if (name !== 'class' && name !== 'id' && name !== 'style') {
                    xattr.push({ name, value });
                }
            }
            if (xattr.length > 0) {
                node.data.xattr = xattr;
            }
        }

        this.nodes.push(node);
        return nodeId;
    }

    /**
     * Add CSS styles to a class
     */
    addClassStyles(className: string, css: Record<string, string>): void {
        let styleId = this.styleMap.get(className);

        if (!styleId) {
            styleId = generateStyleId();
            this.styleMap.set(className, styleId);

            this.styles.push({
                _id: styleId,
                type: 'class',
                name: className,
                styleLess: cssToStyleLess(css),
                fake: false,
            });
        } else {
            // Update existing style
            const style = this.styles.find(s => s._id === styleId);
            if (style) {
                const existingProps = parseInlineStyle(style.styleLess);
                const mergedProps = { ...existingProps, ...css };
                style.styleLess = cssToStyleLess(mergedProps);
            }
        }
    }

    /**
     * Add IX2 animation data
     */
    addIX2Data(ix2Data: IX2Data): void {
        Object.assign(this.events, ix2Data.events);
        Object.assign(this.actionLists, ix2Data.actionLists);

        // Create interaction entries linking events to elements
        for (const [eventId, event] of Object.entries(ix2Data.events)) {
            const interaction: XscpInteraction = {
                id: generateInteractionId(),
                interactionTypeId: event.eventTypeId + '_INTERACTION',
                eventIds: [eventId],
                target: {
                    selector: event.target.selector || '',
                    originalId: event.target.id || '',
                    appliesTo: event.target.appliesTo,
                },
                config: event.config,
            };

            this.interactions.push(interaction);
        }
    }

    /**
     * Add HTML embed node (for raw HTML/CSS/JS)
     */
    addHtmlEmbed(code: string): string {
        const nodeId = generateNodeId();

        const node: XscpNode = {
            _id: nodeId,
            type: 'HtmlEmbed',
            tag: 'div',
            classes: [],
            children: [],
            data: {
                embed: { code },
                search: { exclude: false },
            },
        };

        this.nodes.push(node);
        return nodeId;
    }

    /**
     * Add an image asset
     */
    addAsset(url: string, name: string, type: 'image' | 'video' | 'document' = 'image'): string {
        const assetId = generateNodeId();

        this.assets.push({
            _id: assetId,
            type,
            name,
            url,
        });

        return assetId;
    }

    /**
     * Build the final XscpData object
     */
    build(): XscpData {
        return {
            type: '@webflow/XscpData',
            payload: {
                nodes: this.nodes,
                styles: this.styles,
                assets: this.assets,
                ix1: [],
                ix2: {
                    interactions: this.interactions,
                    events: this.events,
                    actionLists: this.actionLists,
                },
            },
            meta: {
                unlinkedSymbolCount: 0,
                droppedLinks: 0,
                dynBindRemovedCount: 0,
                dynListBindRemovedCount: 0,
                paginationRemovedCount: 0,
                universalBindingsRemovedCount: 0,
                generator: this.options.generatorName,
                timestamp: Date.now(),
            },
        };
    }

    /**
     * Build and return as JSON string
     */
    toJSON(pretty: boolean = true): string {
        const data = this.build();
        return pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
    }
}

// ============================================================================
// HIGH-LEVEL CONVERSION FUNCTIONS
// ============================================================================

/**
 * Create XscpData from HTML content with embedded animations
 */
export function createAnimatedXscpData(
    htmlContent: string,
    cssContent: string,
    ix2Data: IX2Data,
    options: XscpDataBuilderOptions = {}
): XscpData {
    const builder = new XscpDataBuilder(options);

    // Create a container wrapper
    const containerId = builder.addNode('div', {
        classes: ['roflow-animated-container'],
    });

    // Add the animation styles and scripts as HTML embed
    const animationEmbed = `
<style>
/* Roflow Animation System - Translated from GSAP/jQuery/CSS */
${cssContent}
</style>

<!-- Animated Content -->
${htmlContent}

<script>
// Animation initialization handled by Webflow IX2
document.addEventListener('DOMContentLoaded', function() {
    if (window.Webflow) {
        window.Webflow.require('ix2').init();
    }
});
</script>
`.trim();

    const embedId = builder.addHtmlEmbed(animationEmbed);

    // Update container to include embed as child
    const containerNode = builder['nodes'].find(n => n._id === containerId);
    if (containerNode) {
        containerNode.children = [embedId];
    }

    // Add IX2 animation data
    builder.addIX2Data(ix2Data);

    return builder.build();
}

/**
 * Create a simple animated element with IX2 data
 */
export function createAnimatedElement(
    tag: string,
    className: string,
    styles: Record<string, string>,
    ix2Data: IX2Data
): XscpData {
    const builder = new XscpDataBuilder();

    // Add the main element
    builder.addNode(tag, {
        classes: [className],
        style: styles,
    });

    // Add class styles
    builder.addClassStyles(className, styles);

    // Add animations
    builder.addIX2Data(ix2Data);

    return builder.build();
}

/**
 * Generate copy-pasteable Webflow JSON from complete animation translation
 */
export function generateWebflowPasteData(
    translatedAnimations: {
        htmlContent: string;
        cssContent: string;
        ix2Data: IX2Data;
        originalCode: {
            gsap?: string;
            jquery?: string;
            css?: string;
        };
    }
): string {
    const builder = new XscpDataBuilder({
        generatorName: 'Roflow Universal Animation Translator v3.0 - World\'s First GSAP/jQuery to Webflow Native Converter',
    });

    // Create wrapper section
    const sectionId = builder.addNode('section', {
        classes: ['roflow-animation-section'],
    });

    // Create container
    const containerId = builder.addNode('div', {
        classes: ['roflow-container'],
    });

    // Create the animated content embed with full CSS and HTML
    const fullEmbed = `
<!-- ============================================== -->
<!-- ROFLOW ANIMATION TRANSLATOR OUTPUT            -->
<!-- Converted from: GSAP, jQuery, CSS Animations  -->
<!-- This is native-compatible Webflow content     -->
<!-- ============================================== -->

<style>
/* === ANIMATION STYLES === */
${translatedAnimations.cssContent}

/* Container styles */
.roflow-container {
    position: relative;
    width: 100%;
}

.roflow-animation-section {
    overflow: visible;
}
</style>

<!-- === ANIMATED HTML CONTENT === -->
<div class="roflow-animated-wrapper">
${translatedAnimations.htmlContent}
</div>

<!-- === ANIMATION SCRIPTS === -->
<script>
(function() {
    // Roflow Animation System
    // Handles fallback if IX2 doesn't load

    function initRoflowAnimations() {
        // Check if Webflow IX2 is available
        if (window.Webflow && window.Webflow.require) {
            try {
                window.Webflow.require('ix2').init();
                console.log('Roflow: IX2 animations initialized');
            } catch (e) {
                console.log('Roflow: Using fallback animation system');
                initFallbackAnimations();
            }
        } else {
            initFallbackAnimations();
        }
    }

    function initFallbackAnimations() {
        // Fallback: Use CSS animations or load GSAP
        ${translatedAnimations.originalCode.gsap ? `
        // Original GSAP code for fallback
        if (typeof gsap === 'undefined') {
            var script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
            script.onload = function() {
                ${translatedAnimations.originalCode.gsap}
            };
            document.head.appendChild(script);
        } else {
            ${translatedAnimations.originalCode.gsap}
        }
        ` : '// No GSAP fallback needed'}
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRoflowAnimations);
    } else {
        initRoflowAnimations();
    }
})();
</script>
`.trim();

    const embedId = builder.addHtmlEmbed(fullEmbed);

    // Wire up the node hierarchy
    const section = builder['nodes'].find(n => n._id === sectionId);
    const container = builder['nodes'].find(n => n._id === containerId);

    if (section && container) {
        section.children = [containerId];
        container.children = [embedId];
    }

    // Add IX2 animation data for native Webflow interactions
    builder.addIX2Data(translatedAnimations.ix2Data);

    // Add container styles
    builder.addClassStyles('roflow-animation-section', {
        padding: '40px 20px',
        position: 'relative',
    });

    builder.addClassStyles('roflow-container', {
        maxWidth: '1200px',
        marginLeft: 'auto',
        marginRight: 'auto',
    });

    return builder.toJSON();
}

// ============================================================================
// ANIMATION COMPLEXITY ANALYZER
// ============================================================================

export interface AnimationAnalysis {
    totalAnimations: number;
    totalDuration: number;
    complexity: 'simple' | 'moderate' | 'complex' | 'advanced';
    features: string[];
    warnings: string[];
    webflowCompatibility: number; // 0-100%
    recommendations: string[];
}

export function analyzeAnimationsForWebflow(ix2Data: IX2Data): AnimationAnalysis {
    const analysis: AnimationAnalysis = {
        totalAnimations: 0,
        totalDuration: 0,
        complexity: 'simple',
        features: [],
        warnings: [],
        webflowCompatibility: 100,
        recommendations: [],
    };

    const eventCount = Object.keys(ix2Data.events).length;
    const actionListCount = Object.keys(ix2Data.actionLists).length;

    analysis.totalAnimations = eventCount;

    // Calculate total duration
    for (const actionList of Object.values(ix2Data.actionLists)) {
        for (const group of actionList.actionItemGroups) {
            for (const item of group.actionItems) {
                analysis.totalDuration += (item.config.duration + item.config.delay);
            }
        }
    }

    // Convert to seconds
    analysis.totalDuration = analysis.totalDuration / 1000;

    // Detect features
    for (const event of Object.values(ix2Data.events)) {
        if (event.eventTypeId === 'SCROLLING_IN_VIEW') {
            analysis.features.push('Scroll-triggered animations');
        }
        if (event.eventTypeId === 'MOUSE_OVER' || event.eventTypeId === 'MOUSE_OUT') {
            analysis.features.push('Hover interactions');
        }
        if (event.eventTypeId.startsWith('PAGE_')) {
            analysis.features.push('Page load animations');
        }
    }

    // Check for complex features
    for (const actionList of Object.values(ix2Data.actionLists)) {
        if (actionList.continuousParameterGroups && actionList.continuousParameterGroups.length > 0) {
            analysis.features.push('Scrub/parallax animations');
            analysis.webflowCompatibility -= 5; // Slightly more complex
        }

        // Check for staggered animations
        if (actionList.actionItemGroups.length > 3) {
            analysis.features.push('Staggered animations');
        }
    }

    // Remove duplicates
    analysis.features = [...new Set(analysis.features)];

    // Determine complexity
    if (eventCount <= 3 && actionListCount <= 3) {
        analysis.complexity = 'simple';
    } else if (eventCount <= 10 && actionListCount <= 10) {
        analysis.complexity = 'moderate';
    } else if (eventCount <= 25) {
        analysis.complexity = 'complex';
    } else {
        analysis.complexity = 'advanced';
        analysis.warnings.push('Large number of animations may affect performance');
        analysis.webflowCompatibility -= 10;
    }

    // Add warnings for potentially problematic features
    if (analysis.totalDuration > 10) {
        analysis.warnings.push('Long total animation duration - consider optimizing');
    }

    // Add recommendations
    if (analysis.complexity === 'advanced') {
        analysis.recommendations.push('Consider splitting animations into multiple components');
    }

    if (!analysis.features.includes('Page load animations')) {
        analysis.recommendations.push('Add page load trigger for immediate visual feedback');
    }

    if (analysis.webflowCompatibility < 90) {
        analysis.recommendations.push('Some animations may require manual adjustment in Webflow');
    }

    return analysis;
}
