import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { isAuthenticated, clearSessionCookie } from "@/lib/admin/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin/login");
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth is handled by middleware. Only check here for pages that need it.
  // The login page (/admin/login) is allowed through by middleware.
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  const authenticated = isAuthenticated(cookieHeader);

  // If not authenticated (login page), render children without sidebar.
  if (!authenticated) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar logoutAction={logoutAction} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
