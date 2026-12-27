
import { ImageResponse } from "next/og";

export const alt =
  "SignalDesk application monitoring and incident management platform";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(135deg, #090b10 0%, #111a3d 58%, #263cff 100%)",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "72px",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            color: "#c6ff36",
            display: "flex",
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 8,
            marginBottom: 28,
          }}
        >
          SIGNALDESK
        </div>

        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: -2,
            lineHeight: 1.05,
            textAlign: "center",
          }}
        >
          <span>Detect Early.</span>
          <span>Respond Faster.</span>
        </div>

        <div
          style={{
            alignItems: "center",
            color: "#d4d8e2",
            display: "flex",
            fontSize: 30,
            marginTop: 32,
            textAlign: "center",
          }}
        >
          Application Monitoring &amp; Incident Management
        </div>

        <div
          style={{
            alignItems: "center",
            color: "#c6ff36",
            display: "flex",
            fontSize: 22,
            fontWeight: 600,
            marginTop: 28,
          }}
        >
          Monitor Services | Detect Failures | Manage Incidents
        </div>
      </div>
    ),
    size,
  );
}
