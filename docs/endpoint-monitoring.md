# Endpoint monitoring connection

Each SignalDesk project receives a project API key when it is created. Keep that key in the monitored application's server-side environment as `SIGNALDESK_API_KEY`.

The SignalDesk backend also checks registered endpoint URLs on their configured intervals. A project can additionally send application-side health results over its authenticated Socket.IO connection.

Install the Socket.IO client in the monitored application's server package:

```bash
pnpm add socket.io-client
```

Connect from server-side code:

```ts
import { io } from "socket.io-client";

const signalDesk = io(process.env.SIGNALDESK_BACKEND_URL!, {
  auth: {
    apiKey: process.env.SIGNALDESK_API_KEY,
  },
  transports: ["websocket"],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 10000,
});

signalDesk.on("connect", () => {
  console.info("Connected to SignalDesk monitoring.");
});

signalDesk.on("connect_error", (error) => {
  console.error("SignalDesk connection failed:", error.message);
});

export function reportEndpointStatus(input: {
  endpointId: string;
  status: "healthy" | "degraded" | "down" | "unknown";
  statusCode?: number | null;
  responseTimeMs?: number | null;
  errorMessage?: string | null;
}): void {
  signalDesk.emit(
    "endpoint:status",
    {
      ...input,
      checkedAt: new Date().toISOString(),
    },
    (result: { accepted: boolean; error?: string }) => {
      if (!result.accepted) {
        console.error("SignalDesk rejected endpoint status:", result.error);
      }
    },
  );
}
```

The endpoint ID is the MongoDB `_id` returned when the endpoint is registered. Only endpoint IDs belonging to the authenticated project are accepted.

The backend stores the latest endpoint state on the project endpoint and creates one incident document for each continuous outage. The first failed check records the outage start; the first subsequent healthy check records recovery and calculates the downtime duration. Repeated failed checks update the existing unresolved incident instead of creating duplicates.

The project socket connection is authenticated using the project API key. Do not put the key in browser code, public environment variables, source control, or client-side bundles.
