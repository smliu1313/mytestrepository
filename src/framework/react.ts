/**
 * Minimal React-like virtual DOM framework for server-side rendering.
 * Provides createElement and renderToString for building component trees
 * that can be rendered to static HTML strings.
 */

// ── Types ──────────────────────────────────────────────────────────────────

export interface VNode {
  tag: string | ComponentFunction;
  props: Props;
  children: VChild[];
}

export type Props = Record<string, unknown> & {
  className?: string;
  id?: string;
  style?: Record<string, string> | string;
  onClick?: string;
  href?: string;
  type?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  cols?: number;
  'aria-label'?: string;
  'data-category'?: string;
  'data-index'?: string;
};

export type VChild = VNode | string | number | boolean | null | undefined;

export type ComponentFunction = (props: Props & { children?: VChild[] }) => VNode;

// ── State Management (simplified hook-like pattern) ────────────────────────

interface StateStore {
  states: Map<string, unknown[]>;
  currentComponent: string | null;
  stateIndex: number;
}

const store: StateStore = {
  states: new Map(),
  currentComponent: null,
  stateIndex: 0,
};

export function useState<T>(initialValue: T): [T, (newValue: T) => void] {
  const componentId = store.currentComponent ?? 'global';
  if (!store.states.has(componentId)) {
    store.states.set(componentId, []);
  }
  const states = store.states.get(componentId)!;
  const index = store.stateIndex;

  if (states.length <= index) {
    states.push(initialValue);
  }

  const value = states[index] as T;
  const setter = (newValue: T): void => {
    states[index] = newValue;
  };

  store.stateIndex++;
  return [value, setter];
}

// ── createElement ──────────────────────────────────────────────────────────

export function createElement(
  tag: string | ComponentFunction,
  props: Props | null,
  ...children: VChild[]
): VNode {
  const flatChildren = children
    .flat(Infinity)
    .filter((c): c is VChild => c !== null && c !== undefined && c !== false);

  return {
    tag,
    props: props ?? {},
    children: flatChildren,
  };
}

// ── Render to String ───────────────────────────────────────────────────────

const VOID_ELEMENTS: Set<string> = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img',
  'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function propsToAttributes(props: Props): string {
  const attrs: string[] = [];

  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || value === undefined || value === null || value === false) {
      continue;
    }

    if (key === 'className') {
      attrs.push(`class="${escapeHtml(String(value))}"`);
    } else if (key === 'style' && typeof value === 'object') {
      const styleStr = Object.entries(value as Record<string, string>)
        .map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`)
        .join('; ');
      attrs.push(`style="${escapeHtml(styleStr)}"`);
    } else if (key === 'dangerouslySetInnerHTML') {
      // handled in renderToString
      continue;
    } else if (typeof value === 'boolean' && value) {
      attrs.push(key);
    } else {
      attrs.push(`${key}="${escapeHtml(String(value))}"`);
    }
  }

  return attrs.length > 0 ? ' ' + attrs.join(' ') : '';
}

function renderChild(child: VChild): string {
  if (child === null || child === undefined || child === false || child === true) {
    return '';
  }
  if (typeof child === 'string') {
    return escapeHtml(child);
  }
  if (typeof child === 'number') {
    return String(child);
  }
  return renderToString(child);
}

export function renderToString(vnode: VNode | string | number | null | undefined): string {
  if (vnode === null || vnode === undefined) {
    return '';
  }

  if (typeof vnode === 'string') {
    return escapeHtml(vnode);
  }

  if (typeof vnode === 'number') {
    return String(vnode);
  }

  const { tag, props, children } = vnode;

  // If tag is a function component, call it
  if (typeof tag === 'function') {
    const componentName = tag.name || 'Anonymous';
    store.currentComponent = componentName;
    store.stateIndex = 0;
    const result = tag({ ...props, children });
    store.currentComponent = null;
    store.stateIndex = 0;
    return renderToString(result);
  }

  // Handle dangerouslySetInnerHTML
  const dangerousHtml = props.dangerouslySetInnerHTML as { __html: string } | undefined;

  const attrString = propsToAttributes(props);

  if (VOID_ELEMENTS.has(tag)) {
    return `<${tag}${attrString} />`;
  }

  const childHtml = dangerousHtml
    ? dangerousHtml.__html
    : children.map(renderChild).join('');

  return `<${tag}${attrString}>${childHtml}</${tag}>`;
}

// ── Fragment support ───────────────────────────────────────────────────────

export function Fragment(props: { children?: VChild[] }): VNode {
  return createElement('div', null, ...(props.children ?? []));
}

// ── Default export (React-like namespace) ──────────────────────────────────

const React = {
  createElement,
  renderToString,
  useState,
  Fragment,
};

export default React;
