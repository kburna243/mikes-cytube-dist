import type { ReactNode } from "react";
import { Container } from "@/design";
import { Footer } from "@/shared/Footer";
import { cn } from "@/utils/cn";

export function PublicPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main id="main-content" className={cn("flex-1", className)}>
      {children}
    </main>
  );
}

export function PageShell({
  children,
  compactFooter = false,
}: {
  children: ReactNode;
  compactFooter?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {children}
      <Footer compact={compactFooter} />
    </div>
  );
}

export function CenteredMessage({
  title,
  description,
  action,
}: {
  title: string;
  description: ReactNode;
  action?: ReactNode;
}) {
  return (
    <PageShell>
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-16"
      >
        <Container size="narrow">
          <div className="mx-auto max-w-lg rounded-xl border border-outline-variant/70 bg-surface-container-low p-6 text-center">
            <h1 className="text-2xl text-on-surface">{title}</h1>
            <div className="mt-3 text-sm leading-6 text-on-surface-variant">
              {description}
            </div>
            {action ? (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {action}
              </div>
            ) : null}
          </div>
        </Container>
      </main>
    </PageShell>
  );
}
