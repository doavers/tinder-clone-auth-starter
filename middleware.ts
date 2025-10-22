import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "./lib/auth-client";

export async function middleware(request: NextRequest) {
    const { data: session } = await auth.getSession();

    // Protect dashboard and other protected routes
    if (request.nextUrl.pathname.startsWith("/dashboard")) {
        if (!session?.user) {
            // Redirect to sign-in page with callback URL
            const signInUrl = new URL("/sign-in", request.url);
            signInUrl.searchParams.set("callbackUrl", request.url);
            return NextResponse.redirect(signInUrl);
        }
    }

    // Redirect authenticated users away from auth pages
    if (session?.user) {
        const authPages = ["/sign-in", "/sign-up"];
        if (authPages.includes(request.nextUrl.pathname)) {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
    ],
};