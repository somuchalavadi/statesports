import { IdCard } from "lucide-react";
import { event } from "../config/event";

export function DocumentsNotice({ text = event.documentsNotice, title }: { text?: string; title?: string }) {
  const [before, emphasis, after] = text.split(/\b(compulsory)\b/i);

  return <div className="documents-notice">
    <IdCard aria-hidden="true" />
    <p>{title && <><strong>{title}</strong> · </>}{before}<strong>{emphasis}</strong>{after}</p>
  </div>;
}
