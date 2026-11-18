"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const CONTAINER_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08, // Exact 80ms sequential interval
      delayChildren: 0.02,
    },
  },
};

const ITEM_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: 16, // Equivalent to slideY(begin: 0.2)
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.34,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

const REDUCED_VARIANTS: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
};

export function StaggeredContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={prefersReduced ? REDUCED_VARIANTS : CONTAINER_VARIANTS}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggeredItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={prefersReduced ? REDUCED_VARIANTS : ITEM_VARIANTS}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggeredTableBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.tbody
      variants={prefersReduced ? REDUCED_VARIANTS : CONTAINER_VARIANTS}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.tbody>
  );
}

export function StaggeredTableRow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.tr
      variants={prefersReduced ? REDUCED_VARIANTS : ITEM_VARIANTS}
      className={className}
    >
      {children}
    </motion.tr>
  );
}
