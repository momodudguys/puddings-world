import World from './World'
import Paris from './Paris'
import Fireflies from './Fireflies'
import Comfort from './Comfort'
import {DateHub, PlayHub} from './hubs'
import {Santorini, Venice, Rome, Beach, Stargaze, Japan} from './dates1'
import {SnowCabin, FlowerGarden, RainyCafe, Lakeside, MovieNight, Rooftop, ForestCabin} from './dates2'
import {Fishing, Memory, Treasure, Puzzle} from './games1'
import {Bowling, MiniGolf, Racing, Rhythm} from './games2'
import {Cooking, Platformer, HideSeek} from './games3'
import {Home, Little, Dream, Cave} from './personal'

// scene id -> component. Add a new destination by writing a component and registering it here and in scenes/meta.ts.
export const SCENES: Record<string, () => JSX.Element> = {
  world: World, paris: Paris, fireflies: Fireflies, comfort: Comfort, datehub: DateHub, playhub: PlayHub,
  santorini: Santorini, venice: Venice, rome: Rome, beach: Beach, stargaze: Stargaze, japan: Japan, snowcabin: SnowCabin, flowergarden: FlowerGarden, rainycafe: RainyCafe, lakeside: Lakeside, movienight: MovieNight, rooftop: Rooftop, forestcabin: ForestCabin,
  fishing: Fishing, memory: Memory, treasure: Treasure, puzzle: Puzzle, bowling: Bowling, minigolf: MiniGolf, racing: Racing, rhythm: Rhythm, cooking: Cooking, platformer: Platformer, hideseek: HideSeek,
  home: Home, little: Little, dream: Dream, cave: Cave,
}
