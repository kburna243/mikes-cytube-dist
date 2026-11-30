import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleOff,
  Info,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";
import type { AsyncStatus } from "@/api/types";
import type { StatusTone } from "@/api/telemetry";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function Container({
  children,
  className,
  size = "default",
}: {
  children: ReactNode;
  className?: string;
  size?: "default" | "narrow" | "wide";
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "narrow"
          ? "max-w-3xl"
          : size === "wide"
            ? "max-w-[1440px]"
            : "max-w-[1320px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  breadcrumb,
  image,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
  /** URL eines dekorativen Stimmungsbilds, liegt rechts hinter der Überschrift. */
  image?: string;
}) {
  return (
    <header
      className={cn(
        "page-heading border-b border-outline-variant/60 pb-7 pt-6 sm:pb-9 sm:pt-9",
        image && "has-image",
      )}
    >
      {image ? (
        <div className="page-heading-image" aria-hidden="true">
          <img src={image} alt="" decoding="async" draggable={false} />
        </div>
      ) : null}
      {breadcrumb ? (
        <div className="mb-5 text-sm text-outline">{breadcrumb}</div>
      ) : null}
      {eyebrow ? (
        <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-secondary">
          {eyebrow}
        </p>
      ) : null}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-balance text-3xl leading-[1.08] text-on-surface sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <div className="mt-3 max-w-2xl text-[15px] leading-6 text-on-surface-variant">
              {description}
            </div>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}

export function SectionHeading({
  title,
  description,
  action,
  id,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div>
        <h2
          id={id}
          className="text-xl leading-tight text-on-surface sm:text-2xl"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-6 text-on-surface-variant">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "border border-secondary bg-secondary text-on-secondary hover:border-primary-container hover:bg-primary-container active:bg-primary-fixed-dim",
  secondary:
    "border border-outline-variant bg-surface-container-low text-on-surface hover:border-outline hover:bg-surface-container-high",
  ghost:
    "border border-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
  danger:
    "border border-status-danger/50 bg-status-danger/10 text-status-danger hover:border-status-danger hover:bg-status-danger/15",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3.5 py-2 text-sm",
  md: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-12 px-5 py-3 text-base",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    `action-button action-${variant} inline-flex items-center justify-center gap-2 rounded-lg font-medium disabled:pointer-events-none disabled:opacity-50`,
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  iconAfter: IconAfter,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : null}
      {!loading && Icon ? (
        <Icon className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {IconAfter && !loading ? (
        <IconAfter className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                           */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "section" | "li";
}) {
  return (
    <Tag
      className={cn(
        "material-surface rounded-xl border border-outline-variant/70 bg-surface-container-low",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export type BadgeTone =
  "neutral" | "accent" | "warning" | "danger" | "offline" | "outline";

const badgeTones: Record<BadgeTone, string> = {
  neutral:
    "border-outline-variant bg-surface-container-high text-on-surface-variant",
  accent: "border-status-ok/40 bg-status-ok/10 text-status-ok",
  warning: "border-status-warn/40 bg-status-warn/10 text-status-warn",
  danger: "border-status-danger/40 bg-status-danger/10 text-status-danger",
  offline: "border-status-offline/40 bg-status-offline/10 text-status-offline",
  outline: "border-outline-variant bg-transparent text-on-surface-variant",
};

export function Badge({
  children,
  tone = "neutral",
  icon: Icon,
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: LucideIcon;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-6 items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4",
        badgeTones[tone],
        className,
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      {dot ? (
        <span
          className="size-1.5 shrink-0 rounded-full bg-current"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}

export function Notice({
  children,
  title,
  tone = "info",
  icon: Icon,
  className,
}: {
  children: ReactNode;
  title?: ReactNode;
  tone?: "info" | "warning" | "danger" | "success";
  icon?: LucideIcon;
  className?: string;
}) {
  const styles = {
    info: "border-outline-variant bg-surface-container text-on-surface-variant",
    warning: "border-status-warn/30 bg-status-warn/5 text-on-surface-variant",
    danger:
      "border-status-danger/30 bg-status-danger/5 text-on-surface-variant",
    success: "border-status-ok/30 bg-status-ok/5 text-on-surface-variant",
  } as const;
  const defaultIcons: Record<string, LucideIcon> = {
    info: Info,
    warning: AlertTriangle,
    danger: ShieldAlert,
    success: CheckCircle2,
  };
  const IconComponent = Icon ?? defaultIcons[tone];
  const iconColor =
    tone === "warning"
      ? "text-status-warn"
      : tone === "danger"
        ? "text-status-danger"
        : tone === "success"
          ? "text-status-ok"
          : "text-outline";
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "note" : undefined}
      className={cn(
        "flex gap-3 rounded-lg border p-3.5 text-sm leading-6",
        styles[tone],
        className,
      )}
    >
      <IconComponent
        className={cn("mt-0.5 size-4 shrink-0", iconColor)}
        aria-hidden="true"
      />
      <div className="min-w-0">
        {title ? (
          <p className="mb-0.5 font-semibold text-on-surface">{title}</p>
        ) : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Forms                                                              */
/* ------------------------------------------------------------------ */

const controlClass =
  "min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[15px] text-on-surface transition-colors placeholder:text-outline hover:border-outline focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/35 disabled:cursor-not-allowed disabled:opacity-60";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-on-surface"
      >
        {label}
        {required ? (
          <span className="ml-1 text-secondary" aria-hidden="true">
            *
          </span>
        ) : null}
        {required ? <span className="sr-only">Pflichtfeld</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-xs leading-5 text-status-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs leading-5 text-outline">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(controlClass, "min-h-28 resize-y", className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        controlClass,
        "cursor-pointer appearance-none bg-[length:16px] pr-9",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function SearchField({
  value,
  onChange,
  onSubmit,
  label,
  placeholder = "Sorten, Breeder oder Genetik suchen",
  buttonLabel = "Suchen",
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  label: string;
  placeholder?: string;
  buttonLabel?: string;
  id?: string;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-outline"
          aria-hidden="true"
        />
        <Input
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="h-12 pl-10 text-base sm:h-12"
        />
      </div>
      <Button type="submit" size="lg" className="shrink-0 sm:px-6">
        {buttonLabel}
      </Button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs                                                               */
/* ------------------------------------------------------------------ */

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  value,
  onChange,
  label,
  className,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-1 overflow-x-auto border-b border-outline-variant/70 scrollbar-thin",
        className,
      )}
      role="group"
      aria-label={label}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex min-h-11 shrink-0 items-center gap-2 px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "text-secondary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-secondary"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span className="mono-nums rounded border border-outline-variant px-1.5 py-0.5 text-[10px] text-outline">
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data display                                                       */
/* ------------------------------------------------------------------ */

export function Stat({
  label,
  value,
  unit,
  icon: Icon,
  status,
  tone = "neutral",
  target,
  hint,
  note,
  meta,
  display = false,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: LucideIcon;
  status?: ReactNode;
  tone?: StatusTone;
  target?: ReactNode;
  hint?: ReactNode;
  note?: ReactNode;
  meta?: ReactNode;
  display?: boolean;
}) {
  const valueTone =
    tone === "ok"
      ? "text-secondary"
      : tone === "warning"
        ? "text-on-surface"
        : "text-on-surface";
  const statusIcon =
    tone === "ok"
      ? CheckCircle2
      : tone === "warning"
        ? AlertTriangle
        : tone === "danger"
          ? CircleOff
          : tone === "offline"
            ? WifiOff
            : Info;
  const StatusIcon = statusIcon;
  const toneClass =
    tone === "ok"
      ? "text-status-ok"
      : tone === "warning"
        ? "text-status-warn"
        : tone === "danger"
          ? "text-status-danger"
          : tone === "offline"
            ? "text-status-offline"
            : "text-outline";
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium leading-5 text-on-surface-variant">
          {label}
        </p>
        {Icon ? (
          <Icon className="size-4 shrink-0 text-outline" aria-hidden="true" />
        ) : null}
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5">
        <span
          className={cn(
            "mono-nums break-words text-[28px] font-medium leading-none tracking-tight",
            display && "font-exo text-4xl",
            valueTone,
          )}
        >
          {value}
        </span>
        {unit ? (
          <span className="font-mono text-sm text-on-surface-variant">
            {unit}
          </span>
        ) : null}
      </div>
      {status ? (
        <div
          className={cn(
            "mt-3 flex items-center gap-1.5 text-xs font-medium",
            toneClass,
          )}
        >
          <StatusIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </div>
      ) : null}
      {target ? (
        <p className="mt-2 font-mono text-[11px] leading-5 text-outline">
          <span className="text-on-surface-variant">Ziel</span> {target}
        </p>
      ) : null}
      {hint ? (
        <p className="mt-1 text-xs leading-5 text-outline">{hint}</p>
      ) : null}
      {note ? (
        <div className="mt-2 text-xs leading-5 text-on-surface-variant">
          {note}
        </div>
      ) : null}
      {meta ? (
        <div className="mt-3 border-t border-outline-variant/50 pt-2 text-[11px] leading-5 text-outline">
          {meta}
        </div>
      ) : null}
    </Card>
  );
}

export function Table({
  headers,
  rows,
  caption,
  className,
}: {
  headers: ReactNode[];
  rows: ReactNode[][];
  caption?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto rounded-xl border border-outline-variant/70 scrollbar-thin",
        className,
      )}
    >
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        {caption ? (
          <caption className="border-b border-outline-variant/70 bg-surface-container-low px-4 py-3 text-left text-xs text-on-surface-variant">
            {caption}
          </caption>
        ) : null}
        <thead className="bg-surface-container">
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                scope="col"
                className="whitespace-nowrap border-b border-outline-variant/70 px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-outline"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="odd:bg-surface-container-low even:bg-surface-container-lowest/40"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className="border-b border-outline-variant/40 px-4 py-3 align-middle text-on-surface-variant last:border-0"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* States                                                             */
/* ------------------------------------------------------------------ */

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <Card className="p-5" aria-hidden="true">
      <div className="h-3 w-24 animate-pulse rounded bg-surface-container-highest" />
      <div className="mt-4 h-6 w-2/3 animate-pulse rounded bg-surface-container-high" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className="h-3 animate-pulse rounded bg-surface-container-high"
            style={{ width: `${90 - index * 12}%` }}
          />
        ))}
      </div>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = CircleOff,
}: {
  title: string;
  description: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-full border border-outline-variant bg-surface-container">
        <Icon className="size-5 text-outline" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg text-on-surface">{title}</h3>
      <div className="mt-2 max-w-md text-sm leading-6 text-on-surface-variant">
        {description}
      </div>
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  );
}

export function DataState<T>({
  status,
  data,
  error,
  onRetry,
  isEmpty,
  emptyTitle = "Keine Einträge gefunden",
  emptyDescription = "Für diese Auswahl liegen keine Beispieldaten vor.",
  emptyAction,
  loadingLabel = "Daten werden geladen …",
  loading,
  children,
}: {
  status: AsyncStatus;
  data: T | null;
  error: { message: string; status: number } | null;
  onRetry: () => void;
  isEmpty?: (data: T) => boolean;
  emptyTitle?: string;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  loadingLabel?: string;
  loading?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  if (status === "loading") {
    return (
      <div aria-busy="true" aria-live="polite">
        <p className="sr-only">{loadingLabel}</p>
        {loading ?? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div role="alert">
        <Card className="border-status-danger/30 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 size-5 shrink-0 text-status-danger"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h3 className="font-exo text-lg text-on-surface">
                Daten konnten nicht geladen werden
              </h3>
              <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                {error?.message ?? "Unbekannter Fehler."}
              </p>
              {error?.status ? (
                <p className="mt-1 font-mono text-[11px] text-outline">
                  HTTP {error.status}
                </p>
              ) : null}
              <Button
                className="mt-4"
                variant="secondary"
                icon={RefreshCw}
                onClick={onRetry}
              >
                Erneut versuchen
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (data === null) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  if (isEmpty?.(data)) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return <>{children(data)}</>;
}

/* ------------------------------------------------------------------ */
/* Dialog                                                             */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-outline-variant bg-surface-container-low p-0 text-on-surface shadow-2xl backdrop:bg-black/70 open:block"
    >
      <div
        className={cn(
          "p-5 sm:p-6",
          size === "lg" && "sm:p-7",
          size === "sm" && "p-4",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-xl leading-tight text-on-surface">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            aria-label="Dialog schließen"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children ? <div className="mt-5">{children}</div> : null}
        {footer ? (
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}

export function DefinitionList({
  items,
  className,
}: {
  items: { term: string; description: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-0 sm:grid-cols-2", className)}>
      {items.map((item) => (
        <div
          key={item.term}
          className="border-b border-outline-variant/40 py-3.5 last:border-b sm:[&:nth-last-child(2)]:border-b-0"
        >
          <dt className="text-xs font-medium uppercase tracking-wide text-outline">
            {item.term}
          </dt>
          <dd className="mt-1 break-words text-sm leading-6 text-on-surface">
            {item.description}
          </dd>
        </div>
      ))}
    </dl>
  );
}
