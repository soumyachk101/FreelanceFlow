import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
 const token = request.cookies.get("access_token")?.value;
 const isAuthPage = request.nextUrl.pathname.startsWith("/auth");
 const isAppPage = request.nextUrl.pathname.startsWith("/app");
 const isLandingPage = !isAuthPage && !isAppPage;

 if (isAppPage && !token) {
 return NextResponse.redirect(new URL("/auth/login", request.url));
 }

 if (isAuthPage && token) {
 return NextResponse.redirect(new URL("/app/dashboard", request.url));
 }

 return NextResponse.next();
}

export const config = {
 matcher: ["/app/:path*", "/auth/:path*"],
};
