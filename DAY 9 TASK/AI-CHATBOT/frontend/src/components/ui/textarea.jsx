import { forwardRef } from "react";
import { cn } from "../../lib/utils.js";

export const Textarea = forwardRef(function Textarea(
  { className, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-12 w-full resize-none bg-transparent px-3 py-3 text-sm outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  );
});
