"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LoginPage, type AuthenticatedUser } from "@/components/pages/LoginPage";
import type { Role } from "@/lib/types";

const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/admin",
  OWNER: "/owner",
  PELANGGAN: "/pelanggan",
};

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSuccess = (user: AuthenticatedUser) => {
    const redirectTo = searchParams.get("redirectTo");
    router.push(redirectTo && redirectTo.startsWith("/") ? redirectTo : ROLE_HOME[user.role]);
    router.refresh();
  };

  return <LoginPage onSuccess={handleSuccess} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}
