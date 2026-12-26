// src/domain/clock.ts — Injectable clock
import { ISODate, todayNairobi } from "./dates";

export interface Clock {
  today: () => ISODate;
}

export class RealClock implements Clock {
  today = todayNairobi;
}

export class FakeClock implements Clock {
  constructor(private fixedToday: ISODate) {}
  today = () => this.fixedToday;
}

let globalClock: Clock = new RealClock();

export const setClock = (clock: Clock): void => {
  globalClock = clock;
};

export const getClock = (): Clock => globalClock;

export const today = (): ISODate => globalClock.today();
