import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/sams-logo.png"
      alt="Sam's Restro"
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0 rounded-lg object-cover", className)}
      priority
    />
  );
}
