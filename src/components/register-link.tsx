import type { MouseEventHandler, ReactNode } from "react";
import { event } from "../config/event";

export function RegisterLink({ children, className, onClick }: {
  children: ReactNode;
  className: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return <a className={`cta ${className}`} href={event.registrationFormUrl}
    target="_blank" rel="noopener noreferrer" onClick={onClick}>
    {children}<span className="sr-only"> (opens in a new tab)</span>
  </a>;
}
