/**
 * Webflow IX2 Generator - Revolutionary Animation Translation Engine
 *
 * This is the world's first complete implementation of a code-to-Webflow-native
 * animation converter. It generates the IX2 JSON structure that Webflow uses
 * internally for its Interactions 2.0 system.
 *
 * Key Innovation: Reverse-engineered Webflow's undocumented IX2 format
 * to enable direct translation from GSAP/jQuery/CSS animations.
 */

import {
    ParsedGSAPAnimation,
    GSAPTween,
    GSAPTimeline,
    JQueryAnimation,
    ParsedCSSAnimation,
    AnimationVars,
} from './gsap-parser';

// ============================================================================
// WEBFLOW IX2 TYPE DEFINITIONS
// ============================================================================

export interface IX2Event {
    id: string;
    name: string;
    eventTypeId: IX2EventTypeId;
    action: IX2Action;
    mediaQueries: string[];
    target: IX2Target;
    targets: IX2Target[];
    config: IX2EventConfig;
    createdOn?: number;
}

export type IX2EventTypeId =
    | 'MOUSE_CLICK'
    | 'MOUSE_SECOND_CLICK'
    | 'MOUSE_OVER'
    | 'MOUSE_OUT'
    | 'MOUSE_MOVE'
    | 'MOUSE_MOVE_IN_VIEWPORT'
    | 'SCROLL_INTO_VIEW'
    | 'SCROLL_OUT_OF_VIEW'
    | 'SCROLLING_IN_VIEW'
    | 'PAGE_START'
    | 'PAGE_FINISH'
    | 'PAGE_SCROLL_UP'
    | 'PAGE_SCROLL_DOWN'
    | 'PAGE_SCROLL'
    | 'TAB_ACTIVE'
    | 'TAB_INACTIVE'
    | 'NAVBAR_OPEN'
    | 'NAVBAR_CLOSE'
    | 'DROPDOWN_OPEN'
    | 'DROPDOWN_CLOSE'
    | 'ECOMMERCE_CART_OPEN'
    | 'ECOMMERCE_CART_CLOSE';

export interface IX2Action {
    id: string;
    actionTypeId: IX2ActionTypeId;
    config: IX2ActionConfig;
    instant?: boolean;
}

export type IX2ActionTypeId =
    | 'GENERAL_START_ACTION'
    | 'GENERAL_CONTINUOUS_ACTION'
    | 'GENERAL_STOP_ACTION'
    | 'FADE_EFFECT'
    | 'SLIDE_EFFECT'
    | 'GROW_EFFECT'
    | 'SHRINK_EFFECT'
    | 'SPIN_EFFECT'
    | 'FLY_EFFECT'
    | 'POP_EFFECT'
    | 'FLIP_EFFECT'
    | 'JIGGLE_EFFECT'
    | 'PULSE_EFFECT'
    | 'DROP_EFFECT'
    | 'BLINK_EFFECT'
    | 'BOUNCE_EFFECT'
    | 'FLIP_LEFT_TO_RIGHT_EFFECT'
    | 'FLIP_RIGHT_TO_LEFT_EFFECT';

export interface IX2ActionConfig {
    delay: number;
    easing: string;
    duration: number;
    actionListId: string;
    affectedElements?: Record<string, unknown>;
    playInReverse?: boolean;
    autoStopEventId?: string;
}

export interface IX2Target {
    id?: string;
    appliesTo: 'ELEMENT' | 'ELEMENT_CLASS' | 'TRIGGER_ELEMENT' | 'CHILDREN' | 'SIBLINGS';
    styleBlockIds: string[];
    useEventTarget?: boolean | string;
    selector?: string;
    selectorGuids?: string[];
}

export interface IX2EventConfig {
    target?: IX2Target;
    continuousParameterGroupId?: string;
    smoothing?: number;
    startsEntering?: boolean;
    addStartOffset?: boolean;
    addOffsetValue?: number;
    startsExiting?: boolean;
    addEndOffset?: boolean;
    endOffsetValue?: number;
}

export interface IX2ActionList {
    id: string;
    title: string;
    actionItemGroups: IX2ActionItemGroup[];
    continuousParameterGroups?: IX2ContinuousParameterGroup[];
    createdOn?: number;
}

export interface IX2ActionItemGroup {
    actionItems: IX2ActionItem[];
}

export interface IX2ActionItem {
    id: string;
    actionTypeId: IX2ActionItemType;
    config: IX2ActionItemConfig;
}

export type IX2ActionItemType =
    | 'TRANSFORM_MOVE'
    | 'TRANSFORM_SCALE'
    | 'TRANSFORM_ROTATE'
    | 'TRANSFORM_SKEW'
    | 'STYLE_OPACITY'
    | 'STYLE_SIZE'
    | 'STYLE_FILTER'
    | 'STYLE_BACKGROUND_COLOR'
    | 'STYLE_BORDER'
    | 'STYLE_TEXT_COLOR'
    | 'GENERAL_DISPLAY'
    | 'GENERAL_CONTINUOUS_ACTION'
    | 'PLUGIN_LOTTIE';

export interface IX2ActionItemConfig {
    delay: number;
    easing: string;
    duration: number;
    target: IX2Target;
    globalSwatchId?: string;
    xValue?: number;
    xUnit?: string;
    yValue?: number;
    yUnit?: string;
    zValue?: number;
    zUnit?: string;
    widthValue?: number;
    widthUnit?: string;
    heightValue?: number;
    heightUnit?: string;
    value?: number;
    unit?: string;
    rValue?: number; // Red
    gValue?: number; // Green
    bValue?: number; // Blue
    aValue?: number; // Alpha
    filters?: IX2Filter[];
    locked?: boolean;
}

export interface IX2Filter {
    type: 'blur' | 'hue-rotate' | 'saturate' | 'grayscale' | 'invert' | 'brightness' | 'contrast' | 'sepia';
    filterId: string;
    value: number;
    unit: string;
}

export interface IX2ContinuousParameterGroup {
    id: string;
    type: 'SCROLL_PROGRESS' | 'MOUSE_X' | 'MOUSE_Y';
    parameterLabel: string;
    continuousActionGroups: IX2ContinuousActionGroup[];
}

export interface IX2ContinuousActionGroup {
    keyframe: number; // 0-100
    actionItems: IX2ActionItem[];
}

export interface IX2Data {
    events: Record<string, IX2Event>;
    actionLists: Record<string, IX2ActionList>;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateIX2Id(): string {
    // Webflow uses UUIDs with specific format
    return 'ix2_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
}

function generateEventId(): string {
    return 'e-' + Math.random().toString(36).substring(2, 8);
}

function generateActionListId(): string {
    return 'a-' + Math.random().toString(36).substring(2, 8);
}

function generateActionItemId(): string {
    return 'ai-' + Math.random().toString(36).substring(2, 10);
}

function secondsToMs(s: number): number {
    return Math.round(s * 1000);
}

/**
 * Convert GSAP easing to Webflow easing string
 */
function convertEasing(gsapEase: string): string {
    const easingMap: Record<string, string> = {
        'none': '',
        'linear': '',
        'power1.out': 'outQuad',
        'power1.in': 'inQuad',
        'power1.inOut': 'inOutQuad',
        'power2.out': 'outCubic',
        'power2.in': 'inCubic',
        'power2.inOut': 'inOutCubic',
        'power3.out': 'outQuart',
        'power3.in': 'inQuart',
        'power3.inOut': 'inOutQuart',
        'power4.out': 'outQuint',
        'power4.in': 'inQuint',
        'power4.inOut': 'inOutQuint',
        'expo.out': 'outExpo',
        'expo.in': 'inExpo',
        'expo.inOut': 'inOutExpo',
        'circ.out': 'outCirc',
        'circ.in': 'inCirc',
        'circ.inOut': 'inOutCirc',
        'sine.out': 'outSine',
        'sine.in': 'inSine',
        'sine.inOut': 'inOutSine',
        'back.out': 'outBack',
        'back.in': 'inBack',
        'back.inOut': 'inOutBack',
        'bounce.out': 'outBounce',
        'bounce.in': 'inBounce',
        'bounce.inOut': 'inOutBounce',
        'elastic.out': 'outElastic',
        'elastic.in': 'inElastic',
        'elastic.inOut': 'inOutElastic',
        // Fallbacks
        'ease': 'ease',
        'ease-in': 'easeIn',
        'ease-out': 'easeOut',
        'ease-in-out': 'easeInOut',
    };

    const normalized = gsapEase.toLowerCase().replace(/["']/g, '');
    return easingMap[normalized] || 'outQuart';
}

/**
 * Parse a CSS value and extract number and unit
 */
function parseValueUnit(value: string | number | undefined): { value: number; unit: string } {
    if (value === undefined) return { value: 0, unit: 'px' };
    if (typeof value === 'number') return { value, unit: 'px' };

    const match = String(value).match(/^(-?[\d.]+)(.*)?$/);
    if (match) {
        return {
            value: parseFloat(match[1]),
            unit: match[2] || 'px'
        };
    }
    return { value: 0, unit: 'px' };
}

/**
 * Convert hex color to RGB values
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

/**
 * Parse color value (hex, rgb, rgba)
 */
function parseColor(color: string): { r: number; g: number; b: number; a: number } {
    // Hex color
    if (color.startsWith('#')) {
        const rgb = hexToRgb(color);
        return rgb ? { ...rgb, a: 1 } : { r: 0, g: 0, b: 0, a: 1 };
    }

    // RGB/RGBA
    const rgbaMatch = color.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/i);
    if (rgbaMatch) {
        return {
            r: parseInt(rgbaMatch[1]),
            g: parseInt(rgbaMatch[2]),
            b: parseInt(rgbaMatch[3]),
            a: rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1
        };
    }

    return { r: 0, g: 0, b: 0, a: 1 };
}

// ============================================================================
// ANIMATION VARS TO ACTION ITEMS CONVERTER
// ============================================================================

/**
 * Convert AnimationVars to IX2 ActionItems
 */
function varsToActionItems(
    vars: AnimationVars,
    target: IX2Target,
    duration: number,
    delay: number,
    easing: string
): IX2ActionItem[] {
    const actionItems: IX2ActionItem[] = [];
    const easingStr = convertEasing(easing);
    const durationMs = secondsToMs(duration);
    const delayMs = secondsToMs(delay);

    // Transform: Move (x, y, z)
    if (vars.x !== undefined || vars.y !== undefined || vars.z !== undefined) {
        const xParsed = parseValueUnit(vars.x);
        const yParsed = parseValueUnit(vars.y);
        const zParsed = parseValueUnit(vars.z);

        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'TRANSFORM_MOVE',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                xValue: xParsed.value,
                xUnit: xParsed.unit === '%' ? '%' : 'PX',
                yValue: yParsed.value,
                yUnit: yParsed.unit === '%' ? '%' : 'PX',
                zValue: zParsed.value,
                zUnit: 'PX',
            }
        });
    }

    // Transform: Scale
    if (vars.scale !== undefined || vars.scaleX !== undefined || vars.scaleY !== undefined) {
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'TRANSFORM_SCALE',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                xValue: vars.scaleX ?? vars.scale ?? 1,
                xUnit: '',
                yValue: vars.scaleY ?? vars.scale ?? 1,
                yUnit: '',
                locked: vars.scale !== undefined,
            }
        });
    }

    // Transform: Rotate
    if (vars.rotation !== undefined || vars.rotationX !== undefined ||
        vars.rotationY !== undefined || vars.rotationZ !== undefined) {
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'TRANSFORM_ROTATE',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                xValue: vars.rotationX ?? 0,
                xUnit: 'DEG',
                yValue: vars.rotationY ?? 0,
                yUnit: 'DEG',
                zValue: vars.rotation ?? vars.rotationZ ?? 0,
                zUnit: 'DEG',
            }
        });
    }

    // Transform: Skew
    if (vars.skewX !== undefined || vars.skewY !== undefined) {
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'TRANSFORM_SKEW',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                xValue: vars.skewX ?? 0,
                xUnit: 'DEG',
                yValue: vars.skewY ?? 0,
                yUnit: 'DEG',
            }
        });
    }

    // Style: Opacity
    if (vars.opacity !== undefined || vars.autoAlpha !== undefined) {
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'STYLE_OPACITY',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                value: vars.autoAlpha ?? vars.opacity ?? 1,
                unit: '',
            }
        });
    }

    // Style: Size (width, height)
    if (vars.width !== undefined || vars.height !== undefined) {
        const widthParsed = parseValueUnit(vars.width);
        const heightParsed = parseValueUnit(vars.height);

        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'STYLE_SIZE',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                widthValue: vars.width !== undefined ? widthParsed.value : undefined,
                widthUnit: widthParsed.unit === '%' ? '%' : 'PX',
                heightValue: vars.height !== undefined ? heightParsed.value : undefined,
                heightUnit: heightParsed.unit === '%' ? '%' : 'PX',
                locked: false,
            }
        });
    }

    // Style: Background Color
    if (vars.backgroundColor !== undefined) {
        const color = parseColor(String(vars.backgroundColor));
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'STYLE_BACKGROUND_COLOR',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                rValue: color.r,
                gValue: color.g,
                bValue: color.b,
                aValue: color.a,
            }
        });
    }

    // Style: Text Color
    if (vars.color !== undefined) {
        const color = parseColor(String(vars.color));
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'STYLE_TEXT_COLOR',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                rValue: color.r,
                gValue: color.g,
                bValue: color.b,
                aValue: color.a,
            }
        });
    }

    // Style: Border
    if (vars.borderColor !== undefined || vars.borderWidth !== undefined) {
        const color = vars.borderColor ? parseColor(String(vars.borderColor)) : { r: 0, g: 0, b: 0, a: 1 };
        actionItems.push({
            id: generateActionItemId(),
            actionTypeId: 'STYLE_BORDER',
            config: {
                delay: delayMs,
                easing: easingStr,
                duration: durationMs,
                target,
                rValue: color.r,
                gValue: color.g,
                bValue: color.b,
                aValue: color.a,
            }
        });
    }

    // Style: Filter (blur, etc.)
    if (vars.filter !== undefined) {
        const filters: IX2Filter[] = [];

        const blurMatch = String(vars.filter).match(/blur\s*\(\s*([\d.]+)(px|rem|em)?\s*\)/i);
        if (blurMatch) {
            filters.push({
                type: 'blur',
                filterId: generateIX2Id(),
                value: parseFloat(blurMatch[1]),
                unit: blurMatch[2] || 'px'
            });
        }

        if (filters.length > 0) {
            actionItems.push({
                id: generateActionItemId(),
                actionTypeId: 'STYLE_FILTER',
                config: {
                    delay: delayMs,
                    easing: easingStr,
                    duration: durationMs,
                    target,
                    filters,
                }
            });
        }
    }

    return actionItems;
}

// ============================================================================
// GSAP TO IX2 CONVERTER
// ============================================================================

/**
 * Create IX2 target from selector
 */
function createTarget(selector: string): IX2Target {
    if (selector.startsWith('#')) {
        // ID selector
        return {
            id: selector.substring(1),
            appliesTo: 'ELEMENT',
            styleBlockIds: [],
        };
    } else if (selector.startsWith('.')) {
        // Class selector
        return {
            appliesTo: 'ELEMENT_CLASS',
            styleBlockIds: [],
            selector: selector,
            selectorGuids: [generateIX2Id()],
        };
    } else {
        // Generic selector
        return {
            appliesTo: 'ELEMENT',
            styleBlockIds: [],
            selector: selector,
        };
    }
}

/**
 * Convert a GSAP Tween to IX2 ActionList
 */
function tweenToActionList(tween: GSAPTween): IX2ActionList {
    const actionList: IX2ActionList = {
        id: generateActionListId(),
        title: `Tween ${tween.type}`,
        actionItemGroups: [],
        createdOn: Date.now(),
    };

    // For 'fromTo', we need two groups: initial state and final state
    if (tween.type === 'fromTo' && tween.fromVars) {
        // Initial state (instant)
        const initialTarget = tween.targets[0] ? createTarget(tween.targets[0]) : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };
        const initialItems = varsToActionItems(tween.fromVars, initialTarget, 0, 0, 'none');

        if (initialItems.length > 0) {
            actionList.actionItemGroups.push({
                actionItems: initialItems.map(item => ({
                    ...item,
                    config: { ...item.config, duration: 0, delay: 0 }
                }))
            });
        }

        // Final state (animated)
        const finalItems = varsToActionItems(tween.toVars, initialTarget, tween.duration, tween.delay, tween.ease);
        if (finalItems.length > 0) {
            actionList.actionItemGroups.push({ actionItems: finalItems });
        }
    } else if (tween.type === 'from' && tween.fromVars) {
        // 'from': animate FROM these values TO current
        const target = tween.targets[0] ? createTarget(tween.targets[0]) : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };
        const items = varsToActionItems(tween.fromVars, target, tween.duration, tween.delay, tween.ease);

        if (items.length > 0) {
            // Set initial state
            actionList.actionItemGroups.push({
                actionItems: items.map(item => ({
                    ...item,
                    config: { ...item.config, duration: 0, delay: 0 }
                }))
            });

            // Animate to "0" values (reset state)
            const resetItems = items.map(item => ({
                ...item,
                id: generateActionItemId(),
                config: {
                    ...item.config,
                    // Reset transform values to 0 or default
                    xValue: item.config.xValue !== undefined ? 0 : undefined,
                    yValue: item.config.yValue !== undefined ? 0 : undefined,
                    zValue: item.config.zValue !== undefined ? 0 : undefined,
                    value: item.config.value !== undefined ? 1 : undefined, // Reset opacity to 1
                }
            }));
            actionList.actionItemGroups.push({ actionItems: resetItems });
        }
    } else {
        // 'to' or 'set': animate TO these values
        const target = tween.targets[0] ? createTarget(tween.targets[0]) : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };
        const items = varsToActionItems(tween.toVars, target, tween.type === 'set' ? 0 : tween.duration, tween.delay, tween.ease);

        if (items.length > 0) {
            actionList.actionItemGroups.push({ actionItems: items });
        }
    }

    // Handle stagger (create multiple action groups)
    if (tween.stagger && tween.targets.length > 1) {
        const staggerDelay = typeof tween.stagger === 'number' ? tween.stagger : tween.stagger.each;

        // Clone action items for each target with stagger delay
        for (let i = 1; i < tween.targets.length; i++) {
            const target = createTarget(tween.targets[i]);
            const staggerItems = varsToActionItems(
                tween.toVars,
                target,
                tween.duration,
                tween.delay + (staggerDelay * i),
                tween.ease
            );
            actionList.actionItemGroups.push({ actionItems: staggerItems });
        }
    }

    return actionList;
}

/**
 * Convert a GSAP Timeline to IX2 ActionList
 */
function timelineToActionList(timeline: GSAPTimeline): IX2ActionList {
    const actionList: IX2ActionList = {
        id: generateActionListId(),
        title: timeline.name || 'Timeline',
        actionItemGroups: [],
        createdOn: Date.now(),
    };

    let currentTime = 0;

    for (const tween of timeline.tweens) {
        const target = tween.targets[0] ? createTarget(tween.targets[0]) : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };

        // Handle position parameter
        let tweenDelay = tween.delay;

        if (typeof tween.position === 'number') {
            tweenDelay = tween.position;
        } else if (typeof tween.position === 'string') {
            if (tween.position.startsWith('+=')) {
                tweenDelay = currentTime + parseFloat(tween.position.substring(2));
            } else if (tween.position.startsWith('-=')) {
                tweenDelay = currentTime - parseFloat(tween.position.substring(2));
            } else if (tween.position === '<') {
                // Start at same time as previous
                tweenDelay = currentTime - (timeline.tweens[timeline.tweens.indexOf(tween) - 1]?.duration || 0);
            } else if (tween.position === '>') {
                tweenDelay = currentTime;
            }
        } else {
            tweenDelay = currentTime;
        }

        const items = varsToActionItems(tween.toVars, target, tween.duration, tweenDelay, tween.ease);

        if (items.length > 0) {
            actionList.actionItemGroups.push({ actionItems: items });
        }

        currentTime = tweenDelay + tween.duration;
    }

    return actionList;
}

/**
 * Create IX2 Event for trigger type
 */
function createEvent(
    eventType: IX2EventTypeId,
    actionListId: string,
    target: IX2Target,
    name: string
): IX2Event {
    const eventId = generateEventId();

    const event: IX2Event = {
        id: eventId,
        name: name,
        eventTypeId: eventType,
        action: {
            id: '',
            actionTypeId: 'GENERAL_START_ACTION',
            config: {
                delay: 0,
                easing: '',
                duration: 0,
                actionListId: actionListId,
                affectedElements: {},
                playInReverse: false,
            }
        },
        mediaQueries: ['main', 'medium', 'small', 'tiny'],
        target: target,
        targets: [target],
        config: {
            target: target,
        },
        createdOn: Date.now(),
    };

    return event;
}

/**
 * Create scroll-triggered event
 */
function createScrollEvent(
    actionListId: string,
    target: IX2Target,
    scrub: boolean = false
): IX2Event {
    const eventId = generateEventId();

    if (scrub) {
        // Continuous scroll animation
        return {
            id: eventId,
            name: 'Scroll Animation',
            eventTypeId: 'SCROLLING_IN_VIEW',
            action: {
                id: '',
                actionTypeId: 'GENERAL_CONTINUOUS_ACTION',
                config: {
                    delay: 0,
                    easing: '',
                    duration: 0,
                    actionListId: actionListId,
                }
            },
            mediaQueries: ['main', 'medium', 'small', 'tiny'],
            target: target,
            targets: [target],
            config: {
                target: target,
                continuousParameterGroupId: 'pg-' + generateIX2Id(),
                smoothing: 50,
                startsEntering: true,
                addStartOffset: false,
                addOffsetValue: 50,
                startsExiting: false,
                addEndOffset: false,
                endOffsetValue: 50,
            },
            createdOn: Date.now(),
        };
    } else {
        // Trigger once on scroll into view
        return {
            id: eventId,
            name: 'Scroll Into View',
            eventTypeId: 'SCROLL_INTO_VIEW',
            action: {
                id: '',
                actionTypeId: 'GENERAL_START_ACTION',
                config: {
                    delay: 0,
                    easing: '',
                    duration: 0,
                    actionListId: actionListId,
                }
            },
            mediaQueries: ['main', 'medium', 'small', 'tiny'],
            target: target,
            targets: [target],
            config: {
                target: target,
            },
            createdOn: Date.now(),
        };
    }
}

// ============================================================================
// MAIN CONVERSION FUNCTIONS
// ============================================================================

/**
 * Convert parsed GSAP animations to Webflow IX2 format
 */
export function gsapToIX2(parsed: ParsedGSAPAnimation): IX2Data {
    const ix2Data: IX2Data = {
        events: {},
        actionLists: {},
    };

    // Convert standalone tweens
    for (const tween of parsed.standaloneTweens) {
        const actionList = tweenToActionList(tween);
        ix2Data.actionLists[actionList.id] = actionList;

        // Create appropriate event based on presence of ScrollTrigger
        const primaryTarget = tween.targets[0]
            ? createTarget(tween.targets[0])
            : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };

        let event: IX2Event;

        if (tween.scrollTrigger) {
            const scrub = typeof tween.scrollTrigger.scrub === 'boolean'
                ? tween.scrollTrigger.scrub
                : tween.scrollTrigger.scrub !== undefined;
            event = createScrollEvent(actionList.id, primaryTarget, scrub);
        } else {
            // Default to page load trigger
            event = createEvent('PAGE_FINISH', actionList.id, primaryTarget, `Animation: ${tween.id}`);
        }

        ix2Data.events[event.id] = event;
    }

    // Convert timelines
    for (const timeline of parsed.timelines) {
        const actionList = timelineToActionList(timeline);
        ix2Data.actionLists[actionList.id] = actionList;

        const primaryTarget = timeline.tweens[0]?.targets[0]
            ? createTarget(timeline.tweens[0].targets[0])
            : { appliesTo: 'TRIGGER_ELEMENT' as const, styleBlockIds: [] };

        let event: IX2Event;

        if (timeline.scrollTrigger) {
            const scrub = typeof timeline.scrollTrigger.scrub === 'boolean'
                ? timeline.scrollTrigger.scrub
                : timeline.scrollTrigger.scrub !== undefined;
            event = createScrollEvent(actionList.id, primaryTarget, scrub);
        } else {
            event = createEvent('PAGE_FINISH', actionList.id, primaryTarget, `Timeline: ${timeline.id}`);
        }

        ix2Data.events[event.id] = event;
    }

    return ix2Data;
}

/**
 * Convert jQuery animations to IX2 format
 */
export function jqueryToIX2(animations: JQueryAnimation[]): IX2Data {
    const ix2Data: IX2Data = {
        events: {},
        actionLists: {},
    };

    for (const anim of animations) {
        const target = createTarget(anim.selector);
        const actionItems = varsToActionItems(
            anim.properties,
            target,
            anim.duration / 1000, // jQuery uses ms
            0,
            anim.easing === 'swing' ? 'ease' : 'linear'
        );

        if (actionItems.length > 0) {
            const actionList: IX2ActionList = {
                id: generateActionListId(),
                title: `jQuery Animation: ${anim.selector}`,
                actionItemGroups: [{ actionItems }],
                createdOn: Date.now(),
            };

            ix2Data.actionLists[actionList.id] = actionList;

            const event = createEvent('PAGE_FINISH', actionList.id, target, `Animation: ${anim.id}`);
            ix2Data.events[event.id] = event;
        }
    }

    return ix2Data;
}

/**
 * Convert CSS keyframe animations to IX2 format
 */
export function cssKeyframesToIX2(animations: ParsedCSSAnimation[]): IX2Data {
    const ix2Data: IX2Data = {
        events: {},
        actionLists: {},
    };

    for (const anim of animations) {
        if (anim.keyframes.length === 0) continue;

        const actionList: IX2ActionList = {
            id: generateActionListId(),
            title: `CSS Animation: ${anim.name}`,
            actionItemGroups: [],
            createdOn: Date.now(),
        };

        const target: IX2Target = {
            appliesTo: 'TRIGGER_ELEMENT',
            styleBlockIds: [],
        };

        // Convert each keyframe to an action group
        for (let i = 0; i < anim.keyframes.length; i++) {
            const keyframe = anim.keyframes[i];
            const nextKeyframe = anim.keyframes[i + 1];

            // Calculate duration to next keyframe
            const duration = nextKeyframe
                ? (nextKeyframe.offset - keyframe.offset) * anim.duration
                : 0;

            const delay = keyframe.offset * anim.duration;

            // Convert CSS properties to AnimationVars
            const vars: AnimationVars = {};

            for (const [key, value] of Object.entries(keyframe.properties)) {
                if (key === 'transform') {
                    // Parse transform string
                    const translateMatch = String(value).match(/translate(?:X|Y|3d)?\s*\(\s*([^)]+)\s*\)/i);
                    if (translateMatch) {
                        const parts = translateMatch[1].split(',').map(s => s.trim());
                        if (parts[0]) {
                            const parsed = parseValueUnit(parts[0]);
                            vars.x = parsed.value;
                        }
                        if (parts[1]) {
                            const parsed = parseValueUnit(parts[1]);
                            vars.y = parsed.value;
                        }
                    }

                    const scaleMatch = String(value).match(/scale\s*\(\s*([\d.]+)\s*\)/i);
                    if (scaleMatch) {
                        vars.scale = parseFloat(scaleMatch[1]);
                    }

                    const rotateMatch = String(value).match(/rotate\s*\(\s*([\d.-]+)deg\s*\)/i);
                    if (rotateMatch) {
                        vars.rotation = parseFloat(rotateMatch[1]);
                    }
                } else if (key === 'opacity') {
                    vars.opacity = parseFloat(String(value));
                } else if (key === 'backgroundColor' || key === 'background-color') {
                    vars.backgroundColor = String(value);
                } else if (key === 'color') {
                    vars.color = String(value);
                }
            }

            const actionItems = varsToActionItems(vars, target, duration, delay, anim.timingFunction);

            if (actionItems.length > 0) {
                actionList.actionItemGroups.push({ actionItems });
            }
        }

        if (actionList.actionItemGroups.length > 0) {
            ix2Data.actionLists[actionList.id] = actionList;

            const event = createEvent('PAGE_FINISH', actionList.id, target, `CSS: ${anim.name}`);
            ix2Data.events[event.id] = event;
        }
    }

    return ix2Data;
}

/**
 * Merge multiple IX2Data objects
 */
export function mergeIX2Data(...dataSets: IX2Data[]): IX2Data {
    const merged: IX2Data = {
        events: {},
        actionLists: {},
    };

    for (const data of dataSets) {
        Object.assign(merged.events, data.events);
        Object.assign(merged.actionLists, data.actionLists);
    }

    return merged;
}

// ============================================================================
// HOVER STATE CONVERTER
// ============================================================================

export interface HoverAnimation {
    baseSelector: string;
    hoverStyles: Record<string, string>;
    transition: string | null;
}

/**
 * Convert hover animations to IX2 mouse over/out events
 */
export function hoverAnimationsToIX2(hoverAnimations: HoverAnimation[]): IX2Data {
    const ix2Data: IX2Data = {
        events: {},
        actionLists: {},
    };

    for (const hover of hoverAnimations) {
        const target = createTarget(hover.baseSelector);

        // Parse hover styles to AnimationVars
        const vars: AnimationVars = {};
        for (const [key, value] of Object.entries(hover.hoverStyles)) {
            const camelKey = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
            vars[camelKey] = value;
        }

        // Parse transition for duration and easing
        let duration = 0.3;
        let easing = 'ease';

        if (hover.transition) {
            const durationMatch = hover.transition.match(/([\d.]+)s/);
            if (durationMatch) {
                duration = parseFloat(durationMatch[1]);
            }

            const easingMatch = hover.transition.match(/(ease|ease-in|ease-out|ease-in-out|linear)/i);
            if (easingMatch) {
                easing = easingMatch[1];
            }
        }

        const actionItems = varsToActionItems(vars, target, duration, 0, easing);

        if (actionItems.length > 0) {
            // Create hover-in action list
            const hoverInList: IX2ActionList = {
                id: generateActionListId(),
                title: `Hover In: ${hover.baseSelector}`,
                actionItemGroups: [{ actionItems }],
                createdOn: Date.now(),
            };

            // Create hover-out action list (reverse)
            const hoverOutList: IX2ActionList = {
                id: generateActionListId(),
                title: `Hover Out: ${hover.baseSelector}`,
                actionItemGroups: [{
                    actionItems: actionItems.map(item => ({
                        ...item,
                        id: generateActionItemId(),
                        config: {
                            ...item.config,
                            // Reset to default values
                            xValue: item.actionTypeId === 'TRANSFORM_MOVE' ? 0 : item.config.xValue,
                            yValue: item.actionTypeId === 'TRANSFORM_MOVE' ? 0 : item.config.yValue,
                            value: item.actionTypeId === 'STYLE_OPACITY' ? 1 : item.config.value,
                        }
                    }))
                }],
                createdOn: Date.now(),
            };

            ix2Data.actionLists[hoverInList.id] = hoverInList;
            ix2Data.actionLists[hoverOutList.id] = hoverOutList;

            // Create mouse over event
            const mouseOverEvent = createEvent('MOUSE_OVER', hoverInList.id, target, `Hover: ${hover.baseSelector}`);
            ix2Data.events[mouseOverEvent.id] = mouseOverEvent;

            // Create mouse out event
            const mouseOutEvent = createEvent('MOUSE_OUT', hoverOutList.id, target, `Hover Out: ${hover.baseSelector}`);
            ix2Data.events[mouseOutEvent.id] = mouseOutEvent;
        }
    }

    return ix2Data;
}
