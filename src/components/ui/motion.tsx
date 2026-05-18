"use client";

import { type ReactNode } from "react";
import {
  motion,
  type Variants,
  type HTMLMotionProps,
  useReducedMotion,
} from "framer-motion";

/* ─── Fade-up on scroll (Intersection Observer built-in via whileInView) ── */

interface RevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  /** Delay in seconds */
  delay?: number;
  /** Distance to travel (px) */
  y?: number;
  /** Duration in seconds */
  duration?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  y = 30,
  duration = 0.6,
  className,
  ...rest
}: RevealProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? undefined : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* ─── Stagger container + child ─────────────────────────────────── */

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function StaggerGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}

/* ─── Float (gentle bob for emojis) ─────────────────────────────── */

export function Float({
  children,
  className,
  duration = 4,
  y = 10,
}: {
  children: ReactNode;
  className?: string;
  duration?: number;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={className}
      animate={reduced ? undefined : { y: [0, -y, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.span>
  );
}

/* ─── Pop-in (scale bounce for badges/stamps) ───────────────────── */

export function PopIn({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 15,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.span>
  );
}

/* ─── Swing-in (polaroid drop from above) ───────────────────────── */

export function SwingIn({
  children,
  className,
  delay = 0,
  rotate = 4,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  rotate?: number;
}) {
  return (
    <motion.div
      initial={{ y: "-100%", rotate: -30, opacity: 0 }}
      animate={{ y: 0, rotate, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 18,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Bounce counter (for cart badge) ───────────────────────────── */

export function Bounce({
  children,
  className,
  triggerKey,
}: {
  children: ReactNode;
  className?: string;
  /** Change this value to re-trigger the bounce */
  triggerKey: string | number;
}) {
  return (
    <motion.span
      key={triggerKey}
      initial={{ scale: 0.5 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      className={className}
    >
      {children}
    </motion.span>
  );
}

/* ─── Wiggle on hover (for buttons/icons) ───────────────────────── */

export function Wiggle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      whileHover={{ rotate: [0, -3, 3, -2, 0] }}
      transition={{ duration: 0.5 }}
      className={className}
    >
      {children}
    </motion.span>
  );
}
