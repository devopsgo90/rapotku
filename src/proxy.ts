import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// Proteksi route berdasarkan role (requirement.md bagian 3 & 6).
// Next.js 16: middleware diganti proxy.ts
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const path = nextUrl.pathname;

  // Area admin: hanya role ADMIN
  if (path.startsWith("/admin")) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    if (role !== "ADMIN")
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    return;
  }

  // Area orang tua: harus login; admin tidak punya anak -> lempar ke panelnya
  if (path.startsWith("/parent")) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    if (role === "ADMIN")
      return NextResponse.redirect(new URL("/admin", req.url));
  }

  // Halaman login: jika sudah login, lempar ke dashboard masing-masing
  if (path === "/login" && isLoggedIn) {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin" : "/parent", req.url)
    );
  }
});

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/parent/:path*"],
};
