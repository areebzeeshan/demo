"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../layout/DashboardLayout";
import { SidebarContextProvider } from "../../context/SidebarContext";

export default function ProtectedRoute({ children, requireAuth = true }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is logged in and tries to access login page
    if (user && !requireAuth) {
      router.push('/');
    }
    // If user is not logged in and tries to access protected page
    else if (!user && requireAuth) {
      router.push('/login');
    }
  }, [user, router, requireAuth]);

  // For login page (requireAuth = false)
  if (!requireAuth && user) {
    return null;
  }
  // For protected pages (requireAuth = true)
  if (requireAuth && !user) {
    return null;
  }

  return requireAuth ? (
    <SidebarContextProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </SidebarContextProvider>
  ) : (
    children
  );
}
