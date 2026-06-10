"use client";

import { motion } from "framer-motion";

/**
 * App Router template — wraps each page segment with a fade-in animation.
 *
 * `template.tsx` re-mounts on every navigation (unlike `layout.tsx` which persists),
 * so motion.div triggers a fresh animation each time the route changes.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
