"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      if (role === "admin" || role === "super_admin") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/student");
      }
    } else {
      router.push("/auth/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-police-blue-900">
      <div className="text-center text-white">
        <h1 className="text-4xl font-bold mb-2">MP Police Cyber Internship ERP</h1>
        <p className="text-lg opacity-80">Loading...</p>
      </div>
    </div>
  );
}
