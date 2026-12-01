const files = new Map([
  ["/examples/", "./examples/index.html"],
  ["/examples/index.html", "./examples/index.html"],
  ["/examples/custom.css", "./examples/custom.css"],
  ["/examples/bootstrap.min.css", "./examples/bootstrap.min.css"],
  ["/examples/logo.png", "./examples/logo.png"],
  ["/dist/jdatepicker.js", "./dist/jdatepicker.js"],
  ["/dist/jdatepicker.min.js", "./dist/jdatepicker.min.js"],
  ["/dist/jdatepicker.css", "./dist/jdatepicker.css"],
]);

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(Bun.env.PORT ?? 3000),
  fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/" || pathname === "/examples") {
      return Response.redirect(new URL("/examples/", request.url));
    }

    const path = files.get(pathname);
    if (path) return new Response(Bun.file(path));
    return new Response("Not found", { status: 404 });
  },
});

console.log(`JDatepicker is running at ${server.url}examples/`);
