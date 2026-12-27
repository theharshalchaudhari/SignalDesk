
"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  Clock3,
} from "lucide-react";

export type IncidentStatus = "Investigating" | "Triage" | "Fixing";

export interface Incident {
  id: string;
  status: IncidentStatus;
  title: string;
  description: string;
  owner: string;
  initials: string;
  createdAt?: string | Date;
  time?: string;
}

interface ActiveIncidentsProps {
  data?: Incident[];
  onIncidentClick?: (incident: Incident) => void;
  onViewAll?: () => void;
  simulateLive?: boolean;
}

const firstNames = [
  "Alex", "Jamie", "Jordan", "Priya", "Daniel",
  "Maya", "Noah", "Ava", "Riya", "Ethan",
  "Olivia", "Arjun", "Sophia", "Liam", "Ananya",
  "Ryan", "Meera", "Kabir", "Isabella", "Aditya",
];

const surnames = [
  "Morgan", "Chen", "Lee", "Sharma", "Kim",
  "Patel", "Williams", "Thompson", "Mehta", "Wilson",
  "Martin", "Desai", "Brown", "Taylor", "Verma",
  "Clark", "Gupta", "Singh", "Anderson", "Joshi",
];

const reviewSamples = [
  {
    title: "Elevated API response times",
    description: "Latency increased across the public API.",
  },
  {
    title: "Background jobs delayed",
    description: "Several queued jobs are taking longer than usual.",
  },
  {
    title: "Incorrect object classification",
    description: "The detection model is returning inconsistent labels.",
  },
  {
    title: "Detection latency increased",
    description: "Processing time increased across multiple cameras.",
  },
  {
    title: "Missed object detections",
    description: "Some expected objects were not detected.",
  },
  {
    title: "Model confidence anomaly",
    description: "Confidence scores are fluctuating unexpectedly.",
  },
  {
    title: "Duplicate incident reports",
    description: "Repeated events are generating duplicate reports.",
  },
  {
    title: "Camera synchronization issue",
    description: "Camera timestamps are not synchronized.",
  },
  {
    title: "Camera feed interruption",
    description: "A camera stopped sending frames to the detection service.",
  },
  {
    title: "Unusual detection confidence",
    description: "Confidence scores dropped below the expected threshold.",
  },
  {
    title: "Repeated object alerts",
    description: "The same object is triggering multiple alerts.",
  },
  {
    title: "Detection service unavailable",
    description: "The inference service experienced temporary downtime.",
  },
  {
    title: "Storage capacity warning",
    description: "Detection event storage is approaching its configured limit.",
  },
  {
    title: "Delayed event processing",
    description: "Incoming detection events are waiting in the processing queue.",
  },
  {
    title: "Camera connection unstable",
    description: "Intermittent connection failures were reported.",
  },
  {
    title: "Unexpected model output",
    description: "The inference service returned an unexpected prediction.",
  },
  {
    title: "Alert delivery failure",
    description: "Some incident notifications were not delivered.",
  },
  {
    title: "High memory utilization",
    description: "Memory utilization exceeded the configured threshold.",
  },
  {
    title: "Dataset processing failed",
    description: "A dataset processing task did not complete successfully.",
  },
  {
    title: "Inference queue overloaded",
    description: "The inference queue is receiving events faster than it can process.",
  },
  {
    title: "Missing camera metadata",
    description: "Some incoming events do not contain required camera metadata.",
  },
  {
    title: "Model deployment issue",
    description: "The latest model deployment did not pass validation.",
  },
  {
    title: "Event synchronization failure",
    description: "Incident events are not synchronizing across services.",
  },
  {
    title: "Unusual API error rate",
    description: "The API is returning more errors than expected.",
  },
  {
    title: "Detection threshold mismatch",
    description: "The active confidence threshold differs from the configured value.",
  },
  {
    title: "Worker process restarted",
    description: "A background worker restarted unexpectedly.",
  },
  {
    title: "Notification processing delay",
    description: "Incident notifications are taking longer than expected.",
  },
  {
    title: "Camera frame drop detected",
    description: "Incoming camera streams are dropping frames.",
  },
  {
    title: "Database query slowdown",
    description: "Database queries are exceeding their expected response time.",
  },
  {
    title: "Repeated inference failures",
    description: "Multiple inference requests failed during processing.",
  },
];

const initialIncidents: Incident[] = [
  {
    id: "INC-0241",
    status: "Investigating",
    title: "Elevated API response times",
    description: "Latency increased across the public API.",
    owner: "Alex Morgan",
    initials: "AM",
    createdAt: new Date(Date.now() - 12 * 60_000),
  },
  {
    id: "INC-0238",
    status: "Triage",
    title: "Background jobs delayed",
    description: "Several queued jobs are taking longer than usual.",
    owner: "Jamie Chen",
    initials: "JC",
    createdAt: new Date(Date.now() - 28 * 60_000),
  },
  {
    id: "INC-0236",
    status: "Fixing",
    title: "Incorrect object classification",
    description: "The detection model is returning inconsistent labels.",
    owner: "Jordan Lee",
    initials: "JL",
    createdAt: new Date(Date.now() - 42 * 60_000),
  },
];

const statusStyles: Record<IncidentStatus, string> = {
  Investigating: "border-chart-1/20 bg-chart-1/15 text-chart-1",
  Triage: "border-chart-5/20 bg-chart-5/15 text-chart-5",
  Fixing: "border-chart-2/20 bg-chart-2/15 text-chart-2",
};

const avatarStyles = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/15 text-chart-2",
  "bg-chart-3/15 text-chart-3",
  "bg-chart-4/15 text-chart-4",
  "bg-chart-5/15 text-chart-5",
];

type SortMode = "Newest" | "Oldest";

function getTimestamp(incident: Incident): number {
  if (!incident.createdAt) return 0;

  const timestamp = new Date(incident.createdAt).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatTimeAgo(
  incident: Incident,
  currentTime: number,
): string {
  if (!incident.createdAt) {
    return incident.time ?? "Recently";
  }

  const elapsed = Math.max(
    0,
    currentTime - getTimestamp(incident),
  );

  const seconds = Math.floor(elapsed / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d ago`;

  return new Date(incident.createdAt!).toLocaleDateString(
    undefined,
    { day: "numeric", month: "short" },
  );
}

function getAvatarStyle(owner: string): string {
  const index =
    owner.split("").reduce(
      (sum, char) => sum + char.charCodeAt(0),
      0,
    ) % avatarStyles.length;

  return avatarStyles[index];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function pickUnusedIndex(
  total: number,
  used: Set<number>,
): number {
  if (used.size >= total) {
    used.clear();
  }

  const available: number[] = [];

  for (let i = 0; i < total; i++) {
    if (!used.has(i)) available.push(i);
  }

  const index = available[
    Math.floor(Math.random() * available.length)
  ];

  used.add(index);

  return index;
}

export default function ActiveIncidents({
  data,
  onIncidentClick,
  onViewAll,
  simulateLive,
}: ActiveIncidentsProps) {
  const [incidents, setIncidents] = useState<Incident[]>(
    () => data ?? initialIncidents,
  );

  const [sort, setSort] = useState<SortMode>("Newest");
  const [currentTime, setCurrentTime] = useState(Date.now());

  const nextIncidentNumber = useRef(244);
  const usedUsers = useRef(new Set<number>());
  const usedReviews = useRef(new Set<number>());

  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const previousPositions = useRef(new Map<string, number>());

  const isSimulationEnabled =
    simulateLive ?? data === undefined;

  useEffect(() => {
    if (data !== undefined) {
      setIncidents(data);
    }
  }, [data]);

  const pushIncident = useCallback((incident: Incident) => {
    previousPositions.current.clear();

    cardRefs.current.forEach((element, id) => {
      previousPositions.current.set(
        id,
        element.getBoundingClientRect().top,
      );
    });

    setIncidents((current) => {
      if (current.some((item) => item.id === incident.id)) {
        return current;
      }

      return [incident, ...current];
    });
  }, []);

  const createRandomIncident = useCallback((): Incident => {
    const userIndex = pickUnusedIndex(400, usedUsers.current);
    const reviewIndex = pickUnusedIndex(
      reviewSamples.length,
      usedReviews.current,
    );

    const firstName = firstNames[Math.floor(userIndex / 20)];
    const surname = surnames[userIndex % 20];
    const owner = `${firstName} ${surname}`;

    const review = reviewSamples[reviewIndex];

    const statuses: IncidentStatus[] = [
      "Investigating",
      "Triage",
      "Fixing",
    ];

    const status =
      statuses[Math.floor(Math.random() * statuses.length)];

    return {
      id: `INC-${String(nextIncidentNumber.current++).padStart(4, "0")}`,
      status,
      title: review.title,
      description: review.description,
      owner,
      initials: getInitials(owner),
      createdAt: new Date(),
    };
  }, []);

  useEffect(() => {
    if (!isSimulationEnabled) return;

    const interval = window.setInterval(() => {
      pushIncident(createRandomIncident());
    }, 10_000);

    return () => window.clearInterval(interval);
  }, [isSimulationEnabled, pushIncident, createRandomIncident]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 15_000);

    return () => window.clearInterval(interval);
  }, []);

  useLayoutEffect(() => {
    const previous = previousPositions.current;
    previousPositions.current = new Map();

    cardRefs.current.forEach((element, id) => {
      const previousTop = previous.get(id);

      if (previousTop === undefined) return;

      const currentTop = element.getBoundingClientRect().top;
      const difference = previousTop - currentTop;

      if (Math.abs(difference) < 1) return;

      element.animate(
        [
          { transform: `translateY(${difference}px)` },
          { transform: "translateY(0)" },
        ],
        {
          duration: 500,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
    });
  }, [incidents, sort]);

  const displayedIncidents = useMemo(() => {
    const sorted = [...incidents].sort(
      (a, b) => getTimestamp(b) - getTimestamp(a),
    );

    if (sort === "Oldest") sorted.reverse();

    return sorted.slice(0, 3);
  }, [incidents, sort]);

  return (
    <article className="dark flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card px-4 py-3">
      <header className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-card-foreground">
            Active incidents
          </h2>

          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-chart-2 opacity-50" />
            <span className="relative inline-flex size-2 rounded-full bg-chart-2" />
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setSort((current) =>
                current === "Newest" ? "Oldest" : "Newest",
              )
            }
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {sort}
            <ArrowDownWideNarrow className="size-3" />
          </button>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            All
            <ArrowUpRight className="size-3" />
          </button>
        </div>
      </header>

      <div
        className="mt-2.5 grid min-h-0 flex-1 grid-cols-1 grid-rows-3 gap-1.5"
        aria-live="polite"
        aria-relevant="additions"
      >
        {displayedIncidents.map((incident, index) => (
          <button
            key={incident.id}
            ref={(element) => {
              if (element) {
                cardRefs.current.set(incident.id, element);
              } else {
                cardRefs.current.delete(incident.id);
              }
            }}
            type="button"
            onClick={() => onIncidentClick?.(incident)}
            className="incident-card-enter flex h-full min-h-0 min-w-0 flex-col justify-center overflow-hidden rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 text-left transition-colors hover:border-primary/40 hover:bg-muted sm:px-3"
            style={{
              animationDelay: `${index * 50}ms`,
            }}
          >
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-medium ${statusStyles[incident.status]}`}
              >
                {incident.status}
              </span>

              <div className="flex shrink-0 items-center gap-2 text-[9px] text-muted-foreground">
                <span>{incident.id}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3" />
                  {formatTimeAgo(incident, currentTime)}
                </span>
              </div>
            </div>

            <div className="mt-1 min-w-0">
              <h3 className="truncate text-[11px] font-semibold leading-tight text-card-foreground">
                {incident.title}
              </h3>

              <p className="mt-0.5 truncate text-[10px] leading-tight text-muted-foreground">
                {incident.description}
              </p>
            </div>

            <div className="mt-1 flex min-w-0 items-center gap-1.5">
              <span
                className={`flex size-4 shrink-0 items-center justify-center rounded-full text-[7px] font-semibold ${getAvatarStyle(incident.owner)}`}
              >
                {incident.initials}
              </span>

              <span className="truncate text-[9px] font-medium text-card-foreground">
                {incident.owner}
              </span>

              <span className="truncate text-[9px] text-muted-foreground">
                · Incident responder
              </span>
            </div>
          </button>
        ))}

        {Array.from({
          length: Math.max(0, 3 - displayedIncidents.length),
        }).map((_, index) => (
          <div
            key={`empty-${index}`}
            className="flex min-h-0 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground"
          >
            Waiting for incidents
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes incident-card-enter {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .incident-card-enter {
          animation: incident-card-enter 350ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .incident-card-enter {
            animation: none;
          }
        }
      `}</style>
    </article>
  );
}
