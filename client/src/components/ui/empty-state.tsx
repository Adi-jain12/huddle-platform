import type { ReactNode } from "react";
import { CalendarDays } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  action,
  icon,
  className = "",
}: EmptyStateProps) {
  return (
    <section className={`empty-state ${className}`.trim()}>
      <span aria-hidden="true" className="empty-state-icon">
        {icon ?? <CalendarDays size={21} strokeWidth={1.6} />}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action ? <div className="empty-state-action">{action}</div> : null}
    </section>
  );
}
