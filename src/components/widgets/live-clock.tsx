"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function LiveClock({
  timeZone,
  companyName,
}: {
  timeZone: string;
  companyName?: string;
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeString = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now)
    : "--:--:-- --";

  const dateString = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone,
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now)
    : "Loading date...";

  return (
    <Card className="bg-gradient-to-br from-[#0F294A] to-[#1A3F70] text-white border-0">
      <CardContent className="p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-blue-200 font-medium">
            {companyName || "amer-porichoi"} · {timeZone}
          </p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums mt-1">
            {timeString}
          </p>
          <p className="text-xs text-blue-100 mt-1">{dateString}</p>
        </div>
        <div className="rounded-xl bg-white/10 p-3 shrink-0">
          <Clock className="h-6 w-6 text-blue-100" />
        </div>
      </CardContent>
    </Card>
  );
}
