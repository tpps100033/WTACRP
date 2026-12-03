import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('../web/wrpl-parse.js');
const { resolveGroundVictims, buildEvents } = globalThis.WRPLParse._internal;
const axis = { sec: tick => tick };
const unit = (uid, x) => ({ key: 'ground-' + uid, domain: 'ground', groundUid: uid,
  t0: 0, hz: 1, n: 3, x: [x, x + 2, x + 4], y: [10, 11, 12], z: [4, 4, 4],
  spawnTickRaw: 0, deathTickRaw: null, static: false });
const units = [unit(1, 100), unit(2, 200)];
const kills = [1, 2].map(uid => ({ tickRaw: 1.5, victimUid: uid, killerUid: 9,
  hasVictimPos: false, hasKillerPos: true, killerPos: [999, 999, 999] }));
resolveGroundVictims(units, kills, axis);
assert.deepEqual(kills[0].groundVictimPos, [102, 11, 4]);
assert.deepEqual(kills[1].groundVictimPos, [202, 11, 4]);
assert.equal(units[0].deathTickRaw, 1.5);
const events = buildEvents({}, {}, axis, units, { t0: 0, t1: 3 }, {},
  { kills: kills.map(k => ({ tickRaw: k.tickRaw, victimUid: k.victimUid, killerUid: k.killerUid })) },
  null, 1, kills).events;
assert.deepEqual(events.map(e => e.x).sort((a, b) => a - b), [102, 202]);
assert.ok(events.every(e => e.posBasis === 'ground_victim_uid_at_tick'));

const ambiguous = unit(7, 300);
const collision = { tickRaw: 1, victimUid: 7, killerUid: 9, hasVictimPos: true, victimPos: [1, 2, 3] };
resolveGroundVictims([ambiguous], [collision], axis);
assert.equal(ambiguous.deathTickRaw, null);
assert.equal(collision.ambiguousVictim, true);
const unknown = { tickRaw: 1, victimUid: 8, killerUid: 9, hasVictimPos: false,
  hasKillerPos: true, killerPos: [999, 999, 999] };
const unresolved = buildEvents({}, {}, axis, [], { t0: 0, t1: 3 }, {},
  { kills: [{ tickRaw: 1, victimUid: 8, killerUid: 9 }] }, null, 1, [unknown]).events[0];
assert.equal(unresolved.x, null);
console.log('ground kill attribution ok');
