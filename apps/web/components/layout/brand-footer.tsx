"use client";

export function BrandFooter({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <div className="border-t border-sidebar-border px-1 py-3 text-center">
        <span className="text-[10px] font-semibold tracking-wider text-primary">
          SR
        </span>
      </div>
    );
  }
  return (
    <div className="border-t border-sidebar-border px-4 py-3">
      <p className="text-xs font-medium tracking-tight text-sidebar-foreground/75">
        Sam&rsquo;s Restro
      </p>
    </div>
  );
}
