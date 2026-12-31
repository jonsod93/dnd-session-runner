import StoryBar from './StoryBar'

// Control bar shared by the flat and 3D journey playback. Only the 3D one has a
// voice, music and background sounds to turn on and off.
export function JourneyControls({
  label, progress, canGoBack, autoContinue, onBack, onSkip, onToggleAuto, onEnd,
  voiceOn, onToggleVoice, soundsOn, onToggleSounds, storyNow, onSeek,
}) {
  return (
    <div className="journey-controls fixed bottom-4 left-1/2 -translate-x-1/2 z-[2000] w-[260px]">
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

        {/* The story told here, in the 3D one */}
        {storyNow && voiceOn && <div className="text-[#9a9894]"><StoryBar now={storyNow} onSeek={onSeek} /></div>}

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

          {onToggleVoice && (
            <button
              onClick={onToggleVoice}
              className={`transition-colors ${voiceOn ? 'text-gold-400' : 'text-[#9a9894] hover:text-gold-400'}`}
              title={voiceOn ? 'Turn the narrator off' : 'Turn the narrator on'}
              aria-label="Narrator"
              aria-pressed={voiceOn}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                {voiceOn ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9.5l5 5M22 9.5l-5 5" />}
              </svg>
            </button>
          )}

          {onToggleSounds && (
            <button
              onClick={onToggleSounds}
              className={`transition-colors ${soundsOn ? 'text-gold-400' : 'text-[#9a9894] hover:text-gold-400'}`}
              title={soundsOn ? 'Turn music and background sounds off' : 'Turn music and background sounds on'}
              aria-label="Music and background sounds"
              aria-pressed={soundsOn}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18V6l11-2v12" />
                <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
                <circle cx="17.5" cy="16" r="2.5" fill="currentColor" />
                {!soundsOn && <path d="M3 3l18 18" />}
              </svg>
            </button>
          )}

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
