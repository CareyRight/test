import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const isAuth = Boolean(token);
        const isPublic = req.nextUrl.pathname.startsWith("/login") || req.nextUrl.pathname.startsWith("/api/auth");
        if (isPublic) return true;
        return isAuth;
      },
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/goals/:path*", "/notifications/:path*", "/reports/:path*", "/admin/:path*"],
};
