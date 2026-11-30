"use client";

import { MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

const AGENCY_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: AGENCY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
