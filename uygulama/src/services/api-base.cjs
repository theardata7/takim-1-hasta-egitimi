// Expo Hosting serves web API routes on the same origin.
// Installed mobile apps use the existing production API over HTTPS by default.
const PRODUCTION_API = "https://theardatas-team-uygulama--iyi-yasam.expo.app";
function resolveApiBase({ platform, development = false, webUrl, nativeUrl, hostUri }) {
  const normalize = (value) => typeof value === "string" ? value.trim().replace(/\/+$/, "") : "";
  if (platform === "web") return development ? normalize(webUrl) : "";
  const configured = normalize(nativeUrl);
  if (!development) {
    return /^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(configured) ? configured : PRODUCTION_API;
  }
  if (configured) return configured;
  if (typeof hostUri === "string" && hostUri.trim()) {
    return "http://" + hostUri.split(":")[0] + ":3002";
  }
  return "http://localhost:3002";
}
module.exports = { resolveApiBase, PRODUCTION_API };
