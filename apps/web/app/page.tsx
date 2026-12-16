"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@/hooks/use-auth";

export default function HomePage() {
  const { data, isLoading, isError } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (data?.user) {
      const user = data.user as { roleName?: string; permissions?: string[] };
      const rider =
        user.roleName === "DELIVERY_STAFF" &&
        user.permissions?.includes("delivery.rider");
      router.replace(rider ? "/my-deliveries" : "/dashboard");
      return;
    }
    router.replace("/login");
  }, [data, isError, isLoading, router]);

  return null;
}
