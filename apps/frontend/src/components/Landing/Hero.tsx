
"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { GsapButton } from "../common/Gsapbutton";
import { Typewriter } from "../common/Typewriter";
import { Svg } from "../layout/Svg";
import Checks from "../layout/Checks";

const Hero = () => {
  const router = useRouter();
  const fadeRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const illustrationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const updateHero = () => {
      frame = 0;
      if (!fadeRef.current) return;

      const progress = Math.min(
        Math.max(window.scrollY / (window.innerHeight * 0.8), 0),
        1,
      );
      fadeRef.current.style.opacity = String(1 - progress * progress);

      if (overlayRef.current) {
        overlayRef.current.style.opacity = String(progress);
      }

      if (illustrationRef.current) {
        illustrationRef.current.style.transform = `translate3d(0, ${progress * -36}px, 0)`;
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateHero);
    };

    updateHero();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="home"
      ref={fadeRef}
      className="relative grid min-h-0 w-full grid-cols-1 items-center bg-background overflow-x-clip px-5 pt-24 pb-8 text-foreground sm:min-h-dvh sm:px-8 sm:pt-36 sm:pb-36 lg:sticky lg:top-0 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:overflow-hidden lg:px-15 lg:pt-36 dark:bg-hero-background/50"
    >
      <Checks interactive fixed={false} />
      <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl lg:col-start-1 lg:row-start-1 lg:max-w-none">
        <div className="flex flex-col items-start gap-6 sm:gap-7 lg:gap-6 xl:gap-8">
          <p className="w-fit max-w-full rounded-xl bg-primary px-4 py-1 mt-4 font-semibold text-primary-foreground sm:hidden">
            Application Monitoring & Incident Management
          </p>

          <h1 className="w-full min-w-0 text-[clamp(2rem,20vw,2.75rem)] leading-[1.4] font-medium tracking-tight text-foreground sm:text-5xl sm:leading-[1.08] sm:font-normal md:text-7xl lg:text-7xl lg:leading-[1.08] xl:text-8xl xl:leading-[1.12]">
            <span className="block">
              <span className="block">Know when your</span>
              <span className="block">
                <Typewriter
                  words={["Systems Fail", "Services Degrade", "Incidents Occur", "Errors Increase", "Issues Arise"]}
                  className="text-primary"
                />
              </span>
              <span className="block">Before Users Notice</span>
            </span>
          </h1>

          <p className="w-full max-w-lg text-xl leading-relaxed text-foreground/80 sm:max-w-2xl sm:text-2xl lg:max-w-xl lg:text-xl xl:text-2xl">
            Monitor your services, detect incidents early, and manage user-reported
            issues through one unified platform.
          </p>

          <div className="mt-3 flex w-full flex-col gap-3.5 sm:hidden">
            <GsapButton
              variant="default"
              onClick={() =>
                document
                  .getElementById("courses")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="group h-12 w-full justify-center px-4 text-base"
            >
              <span className="whitespace-nowrap">Explore platform</span>
              <Svg
                src="/assets/next.svg"
                className="size-5 -rotate-45 text-primary-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              />
            </GsapButton>

            <GsapButton
              variant="outline"
              onClick={() => router.push("/contact")}
              className="group h-14 w-full justify-center px-4 text-base"
            >
              <span className="whitespace-nowrap">View live demo</span>
            </GsapButton>
          </div>

          <div className="mt-2 hidden w-full flex-col gap-3.5 sm:mt-6 sm:flex sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 lg:mt-8 lg:w-full lg:flex-nowrap lg:gap-4 xl:mt-10 xl:gap-6">
            <GsapButton
              variant="default"
              className="group h-14 w-full justify-center px-4 text-base sm:h-20 sm:w-auto sm:px-8 sm:text-xl lg:h-20 lg:min-w-0 lg:flex-1 lg:px-4 lg:text-lg xl:h-24 xl:px-6 xl:text-xl"
            >
              <span className="text-base whitespace-nowrap sm:text-xl lg:text-lg xl:text-2xl">
                Explore platform
              </span>
              <Svg
                src="/assets/next.svg"
                className="size-5 -rotate-45 text-primary-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary sm:size-8 lg:size-6 xl:size-8"
              />
            </GsapButton>

            <GsapButton
              variant="outline"
              className="group h-14 w-full justify-center px-4 text-base sm:h-20 sm:w-auto sm:px-8 sm:text-xl lg:h-20 lg:min-w-0 lg:flex-1 lg:px-4 lg:text-lg xl:h-24 xl:px-6 xl:text-xl"
            >
              <span className="text-base whitespace-nowrap font-semibold sm:text-xl lg:text-lg xl:text-2xl">
                View live demo
              </span>
              <Svg
                src="/assets/next.svg"
                className="size-5 -rotate-45 text-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-background sm:size-8 lg:size-6 xl:size-8"
              />
            </GsapButton>
          </div>
        </div>
      </div>

      <div
        ref={illustrationRef}
        className="pointer-events-none z-0 hidden min-w-0 will-change-transform lg:relative lg:col-start-2 lg:row-start-1 lg:flex lg:w-full lg:justify-end lg:self-end"
      >

        <Image
          src="/assets/landing/HeroIllustration.svg"
          alt="SignalDesk application monitoring and incident management dashboard illustration"
          width={1536}
          height={1258}
          sizes="(min-width: 1280px) 40vw, (min-width: 1024px) 45vw, 100vw"
          className="landing-hero-illustration h-auto w-full select-none object-contain transition-all duration-200 lg:mb-12 xl:mb-10 dark:text-white"
          draggable={false}
        />
      </div>
    </section>
  );
};

export default Hero;
