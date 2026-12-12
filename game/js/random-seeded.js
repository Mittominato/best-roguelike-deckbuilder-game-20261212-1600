// Seeded randomness for Ember & Tide: every run is reproducible from its
// seed, so a chart can be shared and replayed exactly. Mulberry32 core with
// string-seed hashing (players may type words like "leviathan" as a seed).

export function hashSeedText(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class SeededRandom {
  constructor(seedText) {
    this.seedText = String(seedText);
    this.state = hashSeedText(this.seedText) || 0x9e3779b9;
  }
  nextFloat() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  nextInt(minInclusive, maxInclusive) {
    return minInclusive + Math.floor(this.nextFloat() * (maxInclusive - minInclusive + 1));
  }
  chance(probability) { return this.nextFloat() < probability; }
  pickOne(list) { return list[Math.floor(this.nextFloat() * list.length)]; }
  shuffleInPlace(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.nextFloat() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  weightedPick(entries) { // entries: [{value, weight}]
    let total = 0;
    for (const e of entries) total += e.weight;
    let roll = this.nextFloat() * total;
    for (const e of entries) { roll -= e.weight; if (roll <= 0) return e.value; }
    return entries[entries.length - 1].value;
  }
}
