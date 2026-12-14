import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 "proxy" (the former middleware).
 *  - Refreshes the Supabase session cookies on /admin and /account.
 *  - /admin/*: anyone without a session goes to /admin/login. This is only the first gate; the
 *    admin layout, every admin page and every admin server action re-check profiles.is_admin.
 *  - Adds X-Robots-Tag: noindex to everything under /admin.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // getUser() validates the token with Supabase (getSession() would trust the cookie blindly).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    if (!user && !isLogin) {
      const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
      redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirect;
    }
    if (user && isLogin) {
      const redirect = NextResponse.redirect(new URL("/admin", request.url));
      response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
      redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirect;
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
