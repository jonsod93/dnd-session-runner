import * as cast from './cast'
import { called } from './people'

// For looking at the cast, on the trial page only: ?scene=lineup&who=samuel,queen,...
export function build(play) {
  play.length = 60
  const who = (new URLSearchParams(location.search).get('who') ?? 'samuel').split(',')
  const [pose, start = '1'] = (new URLSearchParams(location.search).get('pose') ?? 'Idle_Loop').split(':')
  const gap = 1.25
  play.place({ from: 0, to: 99, forms: 0.1, dress() {}, shot: [[0, 0, 1.15, Math.max(2.6, (who.length * gap) / 1.7)]] })
  who.forEach((name, i) => {
    const x = (i - (who.length - 1) / 2) * gap
    play.person(cast[name] ?? called(name), { path: () => [x, 0, 0, Math.PI / 2], from: -2, enters: false, armed: [0, 99], acts: [[-99, pose, { speed: 0.1, start: +start }]], clean: false })
  })
  play.air = () => 0.1
}
