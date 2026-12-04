import React from 'react';
import { AlertCircle, Volume2, X } from 'lucide-react';

interface VoiceStatusBannerProps {
  message: string;
  onPlayDeviceVoice: () => void;
  onDismiss: () => void;
  deviceVoiceLabel?: string;
}

export function VoiceStatusBanner({
  message,
  onPlayDeviceVoice,
  onDismiss,
  deviceVoiceLabel = 'Play Device Voice',
}: VoiceStatusBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 shadow-sm"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">{message}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onPlayDeviceVoice}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 border-b-4 border-amber-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600 active:translate-y-0.5 transition-all whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5" />
          {deviceVoiceLabel}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss voice notice"
          className="rounded-xl border border-amber-300 bg-white p-2 text-amber-800 hover:bg-amber-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
