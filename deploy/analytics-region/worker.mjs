const origins = new Set([
  "https://currentandcraft.net",
  "https://www.currentandcraft.net"
]);

export default {
  fetch(request) {
    const origin = request.headers.get("Origin");
    if (request.method !== "GET" || new URL(request.url).pathname !== "/eligibility" ||
        !origins.has(origin)) {
      return new Response(null, { status: 404 });
    }
    const allowByDefault = request.cf?.country === "US" &&
      request.headers.get("Sec-GPC") !== "1";
    return new Response(allowByDefault ? "default-on" : "ask", {
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Cache-Control": "private, no-store",
        "Content-Type": "text/plain; charset=utf-8",
        "Vary": "Origin, Sec-GPC",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }
};
