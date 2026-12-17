"use client";

import { useEffect, useState } from "react";
import { formatManilaTime } from "@/lib/time";

export function ManilaClock({ initialTime }: { initialTime: string }) {
  const [time, setTime] = useState(initialTime);

  useEffect(() => {
    const update = () => setTime(formatManilaTime());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time dateTime={time} suppressHydrationWarning className="tabular-nums">
      {time}
    </time>
  );
}
