import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((request) => {
  const pathname = request.nextUrl.pathname;
  const user = request.auth?.user;

  if (!user?.id) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set(
      "callbackUrl",
      `${pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(loginUrl);
  }

  if (
    pathname.startsWith("/admin") &&
    !user.permissions.includes("system:admin")
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/settings/:path*"],
};
