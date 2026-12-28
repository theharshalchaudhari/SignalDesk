import { isIP } from "node:net";

const LOCAL_DEMO_PORTS = new Set(["4003", "4004"]);

export function validMonitorUrl(
  raw: string,
  environment: "development" | "test" | "production",
): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }

  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    return false;
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  const localDemoHost = hostname === "localhost" || hostname === "127.0.0.1";
  if (
    environment === "development" &&
    localDemoHost &&
    LOCAL_DEMO_PORTS.has(url.port)
  ) {
    return true;
  }

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    return false;
  }

  const ipHostname =
    hostname.startsWith("[") && hostname.endsWith("]")
      ? hostname.slice(1, -1)
      : hostname;
  const ipVersion = isIP(ipHostname);
  if (ipVersion === 4) {
    if (
      ipHostname.startsWith("127.") ||
      ipHostname.startsWith("10.") ||
      ipHostname.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(ipHostname) ||
      ipHostname.startsWith("169.254.")
    ) {
      return false;
    }
  }

  if (
    ipVersion === 6 &&
    (ipHostname === "::" ||
      ipHostname.startsWith("::") ||
      ipHostname.startsWith("fc") ||
      ipHostname.startsWith("fd") ||
      /^fe[89ab]/.test(ipHostname) ||
      ipHostname.startsWith("ff") ||
      ipHostname.startsWith("2001:db8:"))
  ) {
    return false;
  }

  return true;
}
