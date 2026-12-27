"use client";

type PartnerProps = {
  heading?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
};

function CampusIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-1/2 h-56 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl dark:bg-primary/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-16 bottom-6 h-36 w-56 rounded-full bg-secondary/20 blur-3xl dark:bg-secondary/25"
      />

      <svg
        viewBox="0 0 960 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Modern school campus illustration with Livesignaldesk electric blue and lime accents"
        className="relative z-10 h-auto w-full select-none"
      >
        <g className="text-secondary" opacity="0.95">
          <path
            d="M278 72C281 86 287 92 301 95C287 98 281 104 278 118C275 104 269 98 255 95C269 92 275 86 278 72Z"
            fill="currentColor"
          />
          <path
            d="M652 38C656 58 665 67 685 71C665 75 656 84 652 104C648 84 639 75 619 71C639 67 648 58 652 38Z"
            fill="currentColor"
          />
          <path
            d="M748 134C750 144 754 148 764 150C754 152 750 156 748 166C746 156 742 152 732 150C742 148 746 144 748 134Z"
            fill="currentColor"
          />
        </g>

        <g stroke="currentColor" className="text-foreground/30" strokeWidth="1.5">
          <line x1="150" y1="364" x2="815" y2="364" />
          <path d="M545 364L688 386L838 364" fill="none" />
        </g>

        <g stroke="currentColor" className="text-foreground/45" strokeWidth="1.4" fill="none">
          <path d="M225 364V308" />
          <path d="M225 332L204 316M225 322L246 308" />
          <circle cx="204" cy="306" r="18" className="fill-card/70" />
          <circle cx="232" cy="296" r="22" className="fill-card/70" />
          <circle cx="250" cy="316" r="15" className="fill-card/70" />

          <path d="M710 364V312" />
          <circle cx="690" cy="308" r="17" className="fill-card/70" />
          <circle cx="718" cy="295" r="23" className="fill-card/70" />
          <circle cx="742" cy="318" r="15" className="fill-card/70" />
        </g>

        <polygon
          points="266,356 266,262 356,222 356,356"
          className="fill-card stroke-foreground/60"
          strokeWidth="1.8"
        />
        <polygon
          points="612,356 612,238 704,274 704,356"
          className="fill-card stroke-foreground/60"
          strokeWidth="1.8"
        />

        <polygon
          points="330,278 512,138 512,248 330,334"
          className="fill-card stroke-foreground"
          strokeWidth="2"
        />
        <polygon
          points="512,138 662,216 662,324 512,248"
          className="fill-primary stroke-foreground"
          strokeWidth="2"
        />
        <polygon
          points="330,278 512,138 662,216 512,292"
          className="fill-primary/20 stroke-foreground"
          strokeWidth="2"
        />

        <polygon
          points="366,274 494,212 494,252 366,312"
          className="fill-background/85 stroke-foreground/75"
          strokeWidth="1.5"
        />
        <polygon
          points="534,212 636,262 636,298 534,248"
          className="fill-background/40 stroke-secondary/80"
          strokeWidth="1.5"
        />

        <g className="fill-card stroke-foreground" strokeWidth="1.8">
          <polygon points="384,300 398,300 412,366 396,366" />
          <polygon points="434,296 448,296 456,366 440,366" />
          <polygon points="484,292 498,292 500,366 484,366" />
          <polygon points="552,290 568,290 564,366 548,366" />
          <polygon points="598,296 614,296 604,366 588,366" />
        </g>

        <path
          d="M368 354C440 326 544 326 626 354"
          stroke="currentColor"
          className="text-secondary"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <g className="fill-foreground">
          <circle cx="352" cy="334" r="6" />
          <path d="M345 343H359L362 374H342L345 343Z" />
        </g>
      </svg>
    </div>
  );
}

export function Partner({
  heading = "Partnering with schools to shape tomorrow",
  subtitle = "A comprehensive learning platform designed to simplify how schools run coding, commerce, and typing labs.",
  ctaHref = "#contact",
  className = "",
}: PartnerProps) {
  return (
    <section
      id="schools"
      aria-labelledby="partner-heading"
      className={`relative w-full overflow-x-clip border-t border-border/40 py-24 text-foreground sm:py-40 ${className}`}
    >
      <div className="mx-auto max-w-[90%] px-2 sm:px-4">
        <div className="mx-auto max-w-4xl text-center">

          <h2
            id="partner-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-xl">
            {subtitle}
          </p>
        </div>

        <div className="mt-12 sm:mt-16">
          <CampusIllustration />
        </div>


      </div>
    </section>
  );
}

export default Partner;
