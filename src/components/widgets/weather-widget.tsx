"use client";

import { CloudSun, Droplets, Wind } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { WeatherData } from "@/types";

export function WeatherWidget({ weather }: { weather?: WeatherData }) {
  if (!weather) {
    return (
      <Card>
        <CardContent className="p-5 text-xs text-[hsl(var(--muted-foreground))]">
          Weather information unavailable
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
            {weather.city}, {weather.country}
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold tabular-nums">
              {weather.temperatureC}°C
            </span>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              {weather.condition}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-[hsl(var(--muted-foreground))]">
            <span className="inline-flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5 text-blue-500" />
              {weather.humidity}%
            </span>
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5 text-slate-500" />
              {weather.windSpeedKmh} km/h
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-blue-50 dark:bg-blue-950/60 p-3 text-[#0F294A] dark:text-blue-300 shrink-0">
          <CloudSun className="h-6 w-6" />
        </div>
      </CardContent>
    </Card>
  );
}
