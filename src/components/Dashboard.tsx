"use client";

import { useState, useEffect, useCallback } from "react";
import { getStatus, formatCountdown, type StatusInfo } from "@/lib/temporal";

// ─── Binary Status Header ─────────────────────────────────────────────────────
function StatusHeader({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <h1
        className={`font-heading font-[900] text-[7rem] sm:text-[9rem] md:text-[12rem] leading-none tracking-tight transition-colors duration-700 ${
          isActive ? "text-active" : "text-peak"
        }`}
      >
        {isActive ? "YES" : "NO"}
      </h1>
      <p className="font-body text-secondary text-sm sm:text-base tracking-[0.2em] uppercase">
        {isActive
          ? "2x Usage is currently active."
          : "You are currently in standard peak hours."}
      </p>
    </div>
  );
}

// ─── Countdown Timer ──────────────────────────────────────────────────────────
function CountdownTimer({
  seconds,
  label,
  isActive,
}: {
  seconds: number;
  label: string;
  isActive: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="font-body text-secondary text-xs tracking-[0.25em] uppercase">
        {label}
      </span>
      <div
        className={`font-heading font-semibold text-5xl sm:text-7xl md:text-8xl tabular-nums tracking-wider transition-colors duration-700 ${
          isActive ? "text-primary" : "text-primary"
        }`}
      >
        {formatCountdown(seconds)}
      </div>
    </div>
  );
}

// ─── 24-Hour Timeline Bar ─────────────────────────────────────────────────────
function TimelineBar({
  dayName,
  isWeekend,
  peakStartLocal,
  peakEndLocal,
  peakStartPercent,
  peakEndPercent,
  currentPositionPercent,
}: {
  dayName: string;
  isWeekend: boolean;
  peakStartLocal: string;
  peakEndLocal: string;
  peakStartPercent: number;
  peakEndPercent: number;
  currentPositionPercent: number;
}) {
  return (
    <div className="w-full max-w-2xl flex flex-col gap-3">
      {/* Day header */}
      <p className="text-center font-body text-secondary text-sm">
        {isWeekend ? (
          <>{dayName} — <span className="text-active font-semibold">2x all day</span></>
        ) : (
          <>
            {dayName} — peak:{" "}
            <span className="text-primary font-semibold">
              {peakStartLocal}–{peakEndLocal}
            </span>
          </>
        )}
      </p>

      {/* Bar */}
      <div className="relative w-full h-3 rounded-full overflow-hidden bg-active">
        {!isWeekend && (
          <div
            className="absolute top-0 h-full bg-peak"
            style={{
              left: `${peakStartPercent}%`,
              width: `${peakEndPercent - peakStartPercent}%`,
            }}
          />
        )}
        {/* Current position indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-5 bg-primary rounded-sm shadow-md transition-all duration-1000 ease-linear z-10"
          style={{ left: `${currentPositionPercent}%` }}
        />
      </div>

      {/* Time labels under bar */}
      {!isWeekend && (
        <div className="relative w-full h-4">
          <span
            className="absolute text-[10px] text-secondary font-body tracking-wider -translate-x-1/2"
            style={{ left: `${peakStartPercent}%` }}
          >
            {peakStartLocal}
          </span>
          <span
            className="absolute text-[10px] text-secondary font-body tracking-wider -translate-x-1/2"
            style={{ left: `${peakEndPercent}%` }}
          >
            {peakEndLocal}
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-1">
        <span className="flex items-center gap-2 text-xs font-body text-secondary">
          <span className="inline-block w-3 h-3 rounded-sm bg-active" />
          2x usage
        </span>
        <span className="flex items-center gap-2 text-xs font-body text-secondary">
          <span className="inline-block w-3 h-3 rounded-sm bg-peak" />
          Standard
        </span>
      </div>
    </div>
  );
}

// ─── Metadata Cards ───────────────────────────────────────────────────────────
function MetadataGrid({
  timezone,
  localTime,
  etTime,
}: {
  timezone: string;
  localTime: string;
  etTime: string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
      <MetaCard label="Local Zone" value={timezone} />
      <MetaCard label="Local Time" value={localTime} />
      <MetaCard label="Eastern Time" value={etTime} />
    </div>
  );
}

function MetaCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border rounded-md px-5 py-4 text-center">
      <p className="text-[10px] text-secondary tracking-[0.25em] uppercase font-body mb-1.5">
        {label}
      </p>
      <p className="font-heading font-semibold text-primary text-sm sm:text-base">
        {value}
      </p>
    </div>
  );
}

// ─── Eligibility Panel ────────────────────────────────────────────────────────
const plans = [
  { name: "Free", active: true },
  { name: "Pro", active: true },
  { name: "Max", active: true },
  { name: "Team", active: true },
  { name: "Enterprise", active: false },
];

const platforms = ["Claude", "Cowork", "Claude Code", "Claude for Excel", "Claude for PowerPoint"];

function EligibilityPanel() {
  return (
    <div className="w-full max-w-2xl border border-border rounded-md">
      {/* Plans */}
      <div className="px-5 py-4 border-b border-border">
        <p className="text-[10px] text-secondary tracking-[0.25em] uppercase font-body mb-3">
          Eligible Plans
        </p>
        <div className="flex flex-wrap gap-3">
          {plans.map((plan) => (
            <span
              key={plan.name}
              className={`flex items-center gap-1.5 text-sm font-body ${
                plan.active ? "text-active" : "text-secondary"
              }`}
            >
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  plan.active ? "bg-active" : "bg-secondary"
                }`}
              />
              {plan.name}
              <span className="text-[10px] tracking-wider uppercase ml-0.5">
                {plan.active ? "ACTIVE" : "EXCLUDED"}
              </span>
            </span>
          ))}
        </div>
      </div>
      {/* Platforms */}
      <div className="px-5 py-4">
        <p className="text-[10px] text-secondary tracking-[0.25em] uppercase font-body mb-3">
          Supported Platforms
        </p>
        <div className="flex flex-wrap gap-3">
          {platforms.map((p) => (
            <span
              key={p}
              className="text-sm font-body text-subtle border border-border rounded-md px-3 py-1"
            >
              {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Promo Banner ─────────────────────────────────────────────────────────────
function PromoBanner() {
  return (
    <div className="w-full max-w-2xl border border-border rounded-md px-5 py-4 text-center">
      <p className="font-body text-secondary text-sm leading-relaxed">
        The 2x peak window is strictly{" "}
        <span className="text-primary font-semibold">8 AM—2 PM ET</span> on
        weekdays. Outside of these hours, and all day on weekends, usage limits
        are doubled.
      </p>
      <p className="font-body text-secondary text-xs mt-2">
        Promotion valid{" "}
        <span className="text-primary">March 13 – March 27, 2026</span>
      </p>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="flex flex-col items-center gap-4 pt-6 pb-10">
      <div className="flex gap-6 text-[10px] text-secondary tracking-[0.2em] uppercase font-body flex-wrap justify-center">
        <a
          href="https://support.claude.com/en/articles/14063676-claude-march-2026-usage-promotion"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          Promo Details
        </a>
        <a
          href="https://docs.anthropic.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          API Documentation
        </a>
        <a
          href="https://status.anthropic.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          System Status
        </a>
      </div>
      
      <div className="flex flex-col items-center gap-2">
        <a
          href="https://x.com/priyansh0327"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-body text-active hover:text-primary transition-colors"
        >
          Liked it? Follow: @priyansh0327
        </a>
        <p className="text-[10px] text-secondary/50 font-body">
          © 2026 Claude 2x Status
        </p>
      </div>
    </footer>
  );
}

// ─── Main Dashboard Component ─────────────────────────────────────────────────
export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<StatusInfo | null>(null);

  const tick = useCallback(() => {
    setStatus(getStatus());
  }, []);

  useEffect(() => {
    setMounted(true);
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // Prevent hydration mismatch: render nothing meaningful until mounted
  if (!mounted || !status) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-secondary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-bg flex flex-col items-center px-4 py-10 sm:py-16 animate-fade-in">
      <div className="flex flex-col items-center gap-10 sm:gap-14 w-full max-w-3xl">
        {/* Title */}
        <h2 className="font-heading font-semibold text-primary text-sm tracking-[0.25em] uppercase">
          Claude 2x Status
        </h2>

        {/* Binary Status */}
        <StatusHeader isActive={status.isActive} />

        {/* Countdown */}
        <CountdownTimer
          seconds={status.countdownSeconds}
          label={status.nextTransitionLabel}
          isActive={status.isActive}
        />

        {/* Timeline Bar */}
        <TimelineBar
          dayName={status.dayName}
          isWeekend={status.isWeekend}
          peakStartLocal={status.peakStartLocal}
          peakEndLocal={status.peakEndLocal}
          peakStartPercent={status.peakStartPercent}
          peakEndPercent={status.peakEndPercent}
          currentPositionPercent={status.currentPositionPercent}
        />

        {/* Metadata */}
        <MetadataGrid
          timezone={status.timezone}
          localTime={status.localTime}
          etTime={status.etTime}
        />

        {/* Promo Info */}
        <PromoBanner />

        {/* Eligibility */}
        <EligibilityPanel />

        {/* Footer */}
        <Footer />
      </div>
    </main>
  );
}
