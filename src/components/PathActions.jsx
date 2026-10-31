import { useCallback, useState } from "react";
import Button from "./ui/Button";
import Icon from "./ui/Icon";
import { cn } from "../lib/cn";

function PathActions({ path, onOpenFolder, className, compact = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(
    async (event) => {
      event.stopPropagation();
      if (!path) return;
      try {
        await navigator.clipboard.writeText(path);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        setCopied(false);
      }
    },
    [path]
  );

  if (!path) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      <Button
        size="sm"
        variant="ghost"
        onClick={(event) => {
          event.stopPropagation();
          onOpenFolder?.(path);
        }}
        title={path}
      >
        <Icon name="folder" className="h-3.5 w-3.5" />
        {compact ? "Folder" : "Open folder"}
      </Button>
      <Button size="sm" variant="ghost" onClick={handleCopy} title="Copy the full file path">
        <Icon name={copied ? "check" : "copy"} className="h-3.5 w-3.5" />
        {copied ? "Copied" : "Copy path"}
      </Button>
    </div>
  );
}

export default PathActions;
