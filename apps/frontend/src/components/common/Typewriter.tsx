"use client";

import { useEffect, useState } from "react";

export type TypewriterProps = {
  words: string[];
  className?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
};

export function Typewriter({
  words,
  className = "",
  typingSpeed = 90,
  deletingSpeed = 55,
  pauseDuration = 1600,
}: TypewriterProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!words.length) return;

    const currentWord = words[wordIndex % words.length];

    if (!isDeleting && text === currentWord) {
      const timeout = setTimeout(() => setIsDeleting(true), pauseDuration);
      return () => clearTimeout(timeout);
    }

    if (isDeleting && text === "") {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(
      () => {
        setText((prev) =>
          isDeleting
            ? currentWord.slice(0, prev.length - 1)
            : currentWord.slice(0, prev.length + 1)
        );
      },
      isDeleting ? deletingSpeed : typingSpeed
    );

    return () => clearTimeout(timeout);
  }, [text, isDeleting, wordIndex, words, typingSpeed, deletingSpeed, pauseDuration]);

  return (
    <span className="inline-flex items-baseline">
      <span
        className={`underline decoration-[var(--secondary)] decoration-[3px] underline-offset-[10px] ${className}`}
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.95em] w-[3px] translate-y-[0.08em] animate-pulse bg-[var(--secondary)] align-baseline"
      />
    </span>
  );
}
