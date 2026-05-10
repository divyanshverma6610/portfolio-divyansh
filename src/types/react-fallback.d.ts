declare namespace React {
  interface DOMAttributes<T> {
    [key: string]: any;
  }

  interface HTMLAttributes<T> extends DOMAttributes<T> {
    [key: string]: any;
  }

  interface SVGAttributes<T> extends DOMAttributes<T> {
    [key: string]: any;
  }

  interface IntrinsicElements {
    [elemName: string]: any;
  }

  interface CSSProperties {
    [key: string]: string | number | undefined;
  }

  type ReactNode = any;
  type ReactElement = any;
  type PropsWithChildren<P> = P & { children?: ReactNode };
  type MouseEvent<T = Element> = any;
  type FC<P = {}> = (props: PropsWithChildren<P>) => ReactElement | null;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }

  interface ElementClass {}
  interface ElementAttributesProperty { props: {}; }
  interface LibraryManagedAttributes<C, P> { [key: string]: any; }
  interface Element {}
}

declare module 'react' {
  export import CSSProperties = React.CSSProperties;
  export type ReactNode = React.ReactNode;
  export type ReactElement = React.ReactElement;
  export type PropsWithChildren<P> = React.PropsWithChildren<P>;
  export type FC<P = {}> = React.FC<P>;
  export type MouseEvent<T = Element> = React.MouseEvent<T>;
  export function useRef<T = any>(initialValue: T | null): { current: T | null };
  const React: any;
  export default React;
}

declare module 'react-dom' {
  export function createRoot(container: any): { render: (node: any) => void };
}

declare module 'react/jsx-runtime' {
  export function jsx(type: any, props: any, key?: any): any;
  export function jsxs(type: any, props: any, key?: any): any;
  export function jsxDEV(type: any, props: any, key?: any, isStaticChildren?: boolean, source?: any, self?: any): any;
}

declare module 'motion/react' {
  export const motion: any;
  export function useInView(...args: any[]): any;
}

declare module 'lucide-react' {
  export const ChevronRight: any;
  export const ExternalLink: any;
  export const Menu: any;
  const icons: any;
  export default icons;
}
