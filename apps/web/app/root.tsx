import { Links, Meta, Outlet, Scripts, useLocation } from "react-router";
export default function Root() {
  const { pathname } = useLocation();
  return (
    <html
      lang={pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr"}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
