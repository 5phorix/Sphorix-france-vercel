"use client";

import { motion, useReducedMotion } from "framer-motion";

function Item({ name }: { name: string }) {
  return (
    <li className="flex h-14 shrink-0 items-center justify-center rounded-full border border-[#E3E6F4] bg-white px-6">
      <span className="whitespace-nowrap font-bold text-[#1F2F96]">{name}</span>
    </li>
  );
}

/** Deux rangées qui défilent en sens opposés ; liste fixe si les animations sont réduites. */
export default function PlatformMarquee({ names }: { names: string[] }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <ul aria-label="Plateformes" className="flex flex-wrap justify-center gap-3">{names.map((name) => <Item key={name} name={name} />)}</ul>;
  }

  const half = Math.ceil(names.length / 2);
  return (
    <div className="space-y-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      {[names.slice(0, half), names.slice(half)].map((row, i) => (
        <motion.div key={i} className="flex w-max" animate={{ x: i === 0 ? ["0%", "-50%"] : ["-50%", "0%"] }} transition={{ duration: 35, repeat: Infinity, ease: "linear" }}>
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} aria-label={copy === 0 ? "Plateformes" : undefined} className="flex gap-3 pr-3">
              {row.map((name) => <Item key={name} name={name} />)}
            </ul>
          ))}
        </motion.div>
      ))}
    </div>
  );
}
