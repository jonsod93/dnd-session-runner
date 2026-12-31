import StoryBar from './StoryBar'
import './ListenerControls.css'

const ICONS = {
  first: 'M20 6l-7 6 7 6zM12 6l-7 6 7 6zM3 6v12',
  back: 'M18 6l-8 6 8 6zM7 6v12',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  play: 'M7.5 5l11 7-11 7z',
  next: 'M6 6l8 6-8 6zM17 6v12',
  last: 'M4 6l7 6-7 6zM12 6l7 6-7 6zM21 6v12',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  music: 'M9 18V6l11-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  noMusic: 'M9 18V6l11-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM3 3l18 18',
  muted: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5',
}

export function ControlIcon({ icon }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[icon]} /></svg>
}

function Control({ icon, name, big, ...rest }) {
  return (
    <button type="button" aria-label={name} title={name} className={big ? 'big' : undefined} {...rest}>
      <ControlIcon icon={icon} />
    </button>
  )
}

// What the players get when they listen to the journey: nothing but playback
export function ListenerControls({
  label, place, paused, muted, onPause, onMute, onBack, onNext, onFirst, onLast,
  soundsOn, onToggleSounds, storyNow, onSeek,
}) {
  const atEnd = place.at === place.of - 1
  return (
    <div className="listener-controls">
      <div className="listener-place">
        <span>{label || '\u00A0'}</span>
      </div>
      <StoryBar now={storyNow} onSeek={onSeek} />
      <div className="listener-journey">
        <span>The whole journey</span>
        <span>{place.at + 1} / {place.of}</span>
      </div>
      <div className="listener-progress"><div style={{ width: `${((place.at + 1) / place.of) * 100}%` }} /></div>
      <div className="listener-buttons">
        <Control icon="first" name="Start over" onClick={onFirst} />
        <Control icon="back" name="Previous stop" onClick={onBack} disabled={place.at === 0} />
        <Control icon={paused ? 'play' : 'pause'} name={paused ? 'Play' : 'Pause'} big onClick={onPause} />
        <Control icon="next" name={atEnd ? 'Finish' : 'Next stop'} onClick={onNext} />
        <Control icon="last" name="Jump to the end" onClick={onLast} disabled={atEnd} />
        <Control icon={soundsOn ? 'music' : 'noMusic'} name={soundsOn ? 'Voice only' : 'Turn music and background sounds on'} aria-pressed={soundsOn} onClick={onToggleSounds} />
        <Control icon={muted ? 'muted' : 'sound'} name={muted ? 'Turn the sound on' : 'Mute'} aria-pressed={muted} onClick={onMute} />
      </div>
    </div>
  )
}
