// The Expo server export deploys API routes on the same origin. A stale LAN
// environment variable in a production bundle must never redirect a browser.
function resolveApiBase({ platform, development = false, webUrl, nativeUrl, hostUri }) {
  const normalize = (value) => typeof value === "string" ? value.trim().replace(/\/+$/, "") : "";
  if (platform === "web") {
    return development ? normalize(webUrl) : "";
  }
  const configured = normalize(nativeUrl);
  if (configured) return configured;
  if (typeof hostUri === "string" && hostUri.trim()) {
    return "http://" + hostUri.split(":")[0] + ":3002";
  }
  return "http://localhost:3002";
}
module.exports = { resolveApiBase };
