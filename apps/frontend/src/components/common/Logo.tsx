import React from "react";
import Link from "next/link";

interface LogoProps {
  src: string;
  alt: string;
  href?: string;
  className?: string;
}

export function Logo({ src, alt, href = "/", className = "" }: LogoProps) {
  return (
    <Link href={href} aria-label={alt} className="shrink-0">
      <div
        role="img"
        className={`bg-primary transition-all duration-300 w-32.5 h-15 hover:opacity-80 ${className}`}
        style={{
          maskImage: `url("${src}")`,
          maskSize: 'contain',
          maskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskImage: `url("${src}")`,
          WebkitMaskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
        }}
      />
    </Link>
  );
}