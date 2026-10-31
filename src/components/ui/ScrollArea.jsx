import { cn } from "../../lib/cn";

function ScrollArea({ className, children }) {
  return <div className={cn("overflow-auto", className)}>{children}</div>;
}

export default ScrollArea;
