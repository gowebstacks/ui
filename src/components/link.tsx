"use client";

import {
  createContext,
  forwardRef,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

export type LinkComponent = ComponentType<LinkProps>;

const LinkContext = createContext<LinkComponent | null>(null);

export function LinkProvider({
  component,
  children,
}: {
  component: LinkComponent;
  children: ReactNode;
}) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}

export function useLinkComponent(): LinkComponent | null {
  return useContext(LinkContext);
}

export const AppLink = forwardRef<
  HTMLAnchorElement,
  LinkProps & { linkComponent?: LinkComponent }
>(function AppLink({ href, className, children, linkComponent, ...rest }, ref) {
  const ctx = useLinkComponent();
  const Comp = (linkComponent ?? ctx) as
    | ComponentType<LinkProps & { ref?: Ref<HTMLAnchorElement> }>
    | null;
  if (Comp) {
    return (
      <Comp ref={ref} href={href} className={className} {...rest}>
        {children}
      </Comp>
    );
  }
  return (
    <a ref={ref} href={href} className={className} {...rest}>
      {children}
    </a>
  );
});
