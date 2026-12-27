import React, { useEffect, useState } from 'react';

export default function CountdownTimer({ deadline, label }) {
  const [timeLeft, setTimeLeft] = useState(calcTimeLeft(deadline));

  useEffect(() => {
    const tick = setInterval(() => setTimeLeft(calcTimeLeft(deadline)), 1000);
    return () => clearInterval(tick);
  }, [deadline]);

  if (!timeLeft || timeLeft.expired) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
        <span className="material-symbols-outlined text-sm">timer_off</span>
        {label || 'Réservations closes'}
      </span>
    );
  }

  const { days, hours, minutes, seconds } = timeLeft;

  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="material-symbols-outlined text-sm text-amber-500">timer</span>
      <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
        {days > 0 && `${days}j `}{hours}h {minutes}m {seconds}s
      </span>
      {label && <span className="text-[10px] text-slate-400">{label}</span>}
    </div>
  );
}

function calcTimeLeft(deadlineStr) {
  const deadline = new Date(deadlineStr);
  const now = new Date();
  const diff = deadline - now;
  if (diff <= 0) return { expired: true };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}
