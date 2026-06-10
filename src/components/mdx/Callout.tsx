import { Info, AlertTriangle, AlertCircle } from "lucide-react";

type CalloutType = "info" | "warning" | "error";

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const calloutConfig: Record<
  CalloutType,
  {
    icon: React.ComponentType<{ className?: string }>;
    borderClass: string;
    bgClass: string;
    iconClass: string;
    title: string;
  }
> = {
  info: {
    icon: Info,
    borderClass: "border-l-blue-500",
    bgClass: "bg-blue-500/5 dark:bg-blue-500/10",
    iconClass: "text-blue-500",
    title: "提示",
  },
  warning: {
    icon: AlertTriangle,
    borderClass: "border-l-amber-500",
    bgClass: "bg-amber-500/5 dark:bg-amber-500/10",
    iconClass: "text-amber-500",
    title: "注意",
  },
  error: {
    icon: AlertCircle,
    borderClass: "border-l-red-500",
    bgClass: "bg-red-500/5 dark:bg-red-500/10",
    iconClass: "text-red-500",
    title: "警告",
  },
};

export function Callout({ type = "info", title, children }: CalloutProps) {
  const config = calloutConfig[type];
  const Icon = config.icon;
  const displayTitle = title ?? config.title;

  return (
    <div
      className={`mb-6 rounded-r-lg border-l-4 p-4 ${config.borderClass} ${config.bgClass}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconClass}`} />
        <div className="min-w-0 flex-1">
          <p className={`mb-1 text-sm font-semibold ${config.iconClass}`}>
            {displayTitle}
          </p>
          <div className="text-sm leading-relaxed text-foreground/80">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
