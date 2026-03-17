"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notificationApi } from "@/lib/api";

interface DashboardLayoutProps {
  children: React.ReactNode;
  requiredRole: "admin" | "student";
}

export function DashboardLayout({ children, requiredRole }: DashboardLayoutProps) {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [role, setRole] = useState<string>("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    const storedRole = localStorage.getItem("role");

    if (!token || !storedUser) {
      router.push("/auth/login");
      return;
    }

    const parsedRole = storedRole || "";
    if (requiredRole === "admin" && !["admin", "super_admin"].includes(parsedRole)) {
      router.push("/dashboard/student");
      return;
    }
    if (requiredRole === "student" && parsedRole !== "student") {
      router.push("/dashboard/admin");
      return;
    }

    setUser(JSON.parse(storedUser));
    setRole(parsedRole);
    setLoading(false);

    notificationApi
      .getMyNotifications({ unreadOnly: "true" })
      .then((res) => {
        setUnreadCount(res.data?.data?.unreadCount || 0);
      })
      .catch(() => {});
  }, [router, requiredRole]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-police-blue-900 mx-auto" />
          <p className="mt-4 text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        role={role as "admin" | "super_admin" | "student"}
        userName={user?.name || ""}
      />

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b px-4 lg:px-8 h-16 flex items-center justify-between">
          <div className="lg:hidden w-10" />
          <h2 className="text-lg font-semibold text-police-blue-900">
            {role === "student" ? "Student Portal" : "Admin Portal"}
          </h2>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{role?.replace("_", " ")}</p>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
