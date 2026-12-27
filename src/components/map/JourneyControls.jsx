// Control bar shared by the flat and 3D journey playback
export function JourneyControls({
  label, progress, canGoBack, autoContinue, onBack, onSkip, onToggleAuto, onEnd,
}) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[2000] w-[260px]">
      <div className="bg-slate-900/90 border border-white/[0.12] rounded-lg px-3 py-2 backdrop-blur-sm shadow-xl">
        {/* Row 1: Label + progress */}
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`text-xs font-medium truncate flex-1 ${label ? 'text-gold-400' : 'text-transparent'}`}>
            {label || '\u00A0'}
          </span>
          <div className="w-16 h-1.5 bg-white/[0.08] rounded-full overflow-hidden shrink-0">
            <div
              className="h-full bg-gold-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Row 2: Navigation controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className={`text-xs whitespace-nowrap transition-colors ${canGoBack ? 'text-[#9a9894] hover:text-gold-400' : 'text-[#9a9894]/20 pointer-events-none'}`}
              title="Previous event"
            >
              ⏮
            </button>
            <button
              onClick={onSkip}
              className="text-xs text-[#9a9894] hover:text-gold-400 transition-colors whitespace-nowrap"
              title="Skip to next event"
            >
              ⏭
            </button>
          </div>

          <label className="flex items-center gap-1.5 cursor-pointer" title="Automatically continue past events">
            <input
              type="checkbox"
              checked={autoContinue}
              onChange={onToggleAuto}
              className="w-3 h-3 accent-gold-400 cursor-pointer"
            />
            <span className="text-xs text-[#9a9894] whitespace-nowrap">Auto</span>
          </label>

          <button
            onClick={onEnd}
            className="text-xs text-[#9a9894] hover:text-red-400 transition-colors whitespace-nowrap"
            title="End journey"
          >
            End
          </button>
        </div>
      </div>
    </div>
  )
}
