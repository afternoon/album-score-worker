// album-score-worker.ts
// Deploy with: wrangler deploy

// ── Helpers ──────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Sample `n` items without replacement from `arr`. */
function sample<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const result: T[] = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * (copy.length - i));
    result.push(copy[idx]);
    copy[idx] = copy[copy.length - 1 - i];
  }
  return result;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function titleCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

// ── Name / shape generators ───────────────────────────────────────────────────

function randomName(length = 6): string {
  const vowels     = ["a", "e", "i", "o", "u", ""];
  const consonants = ["b","c","d","f","g","h","j","k","l","m",
                      "n","p","q","r","s","t","v","w","x","y","z"];

  const a = sample(consonants, Math.floor(length / 2));
  let x = 1;
  while (x < length) {
    a.splice(x, 0, pick(vowels));
    x += 2;
  }
  return titleCase(a.join(""));
}

// ── Data tables ───────────────────────────────────────────────────────────────

const MOOD = [
  "Accepted","Accomplished","Aggravated","Alone","Amused","Angry","Annoyed",
  "Anxious","Apathetic","Apologetic","Ashamed","Awake","Bewildered","Bitchy",
  "Bittersweet","Blah","Blank","Blissful","Bored","Bouncy","Brooding","Calm",
  "Cautious","Chaotic","Cheerful","Chilled","Chipper","Cold","Complacent",
  "Confused","Content","Cranky","Crappy","Crazy","Crushed","Curious","Cynical",
  "Dark","Defensive","Delusional","Demented","Depressed","Determined","Devious",
  "Dirty","Disappointed","Discontent","Ditzy","Dorky","Drained","Drunk",
  "Ecstatic","Energetic","Enraged","Enthralled","Envious","Exanimate","Excited",
  "Exhausted","Fearful","Flirty","Forgetful","Frustrated","Full","Geeky",
  "Giddy","Giggly","Gloomy","Good","Grateful","Groggy","Grumpy","Guilty",
  "Happy","Heartbroken","High","Hopeful","Hot","Hungry","Hyper","Impressed",
  "Indescribable","Indifferent","Infuriated","Irate","Irritated","Jealous",
  "Joyful","Jubilant","Lazy","Lethargic","Listless","Lonely","Loved","Mad",
  "Melancholy","Mellow","Mischievous","Moody","Morose","Naughty","Nerdy",
  "Numb","Okay","Optimistic","Peaceful","Pessimistic","Pissed off","Pleased",
  "Predatory","Quixotic","Rapturous","Recumbent","Refreshed","Rejected",
  "Rejuvenated","Relaxed","Relieved","Restless","Rushed","Sad","Satisfied",
  "Shocked","Sick","Silly","Sleepy","Smart","Stressed","Surprised","Sympathetic",
  "Thankful","Tired","Touched","Uncomfortable","Weird",
];

const INSTRUMENT = ["Drum machine","Sampler","FM synth","Subtractive synth",
                    "Granular synth","Wavetable synth","Modular","Bass synth",
                    "Field recording","An acoustic instrument","Your voice","Noise source",
                    "A piece of kitchen equipment","A YouTube video","Radio interference",
                    "A phone call or voicemail","Something you find outside","A broken or malfunctioning device",
                    "Feedback loop","Contact mic on a household object"];
const FILTER     = ["Bandpass","Lowpass","Hipass","Notch","None","Chords","Sounds"];
const MODULATION = ["Audio","Pings","Slow lfo","Sweep","None","Chords","Stepped"];
const TEXTURE    = ["Sparse","Dense","Evolving slowly","Static","Glitchy",
                    "Granular","Raw and unprocessed","Heavily layered","Minimal — one sound only"];
const SPACE      = ["Dry — no reverb or delay","One long tail only","Short tight room",
                    "Dub delay","Infinite reverb","Slapback","Heavy pre-delay","Gated reverb"];
const CHORDS     = ["High","Mid","Low","Odd","Major","Slow","Fast",
                    "Smooth","Coarse","None","None"];
const SEQUENCE   = ["Random","2","3","4","5","6","8","16",
                    "Audio clocked","Chord clocked","None","None"];
const GROOVE     = ["Straight — no swing","Swing at 54%","Swing at 62%","Off-grid — quantize to 70%",
                    "Polyrhythm: 3 against 4","Hi-hat carries groove, kick is minimal",
                    "Kick only on 1","No kick","All percussion from one source"];
const BPM_RANGE  = ["108–114","118–122","124–128","130–135","138–145","Free — no click"];

// ── Score generator ───────────────────────────────────────────────────────────

function generateScore(): string {
  const albumTitle = randomName(8);
  const lines: string[] = [];

  lines.push(albumTitle);
  lines.push("-".repeat(albumTitle.length));
  lines.push(`BPM: ${pick(BPM_RANGE)}.`);
  lines.push("");

  const trackCount = randInt(5, 11);

  for (let i = 1; i <= trackCount; i++) {
    const trackName = randomName(randInt(5, 12));
    lines.push(`Track ${i}: ${trackName}`);
    lines.push(`Mood: ${pick(MOOD)}, ${pick(MOOD)}.`);
    lines.push(`Instrument: ${pick(INSTRUMENT)}.`);
    lines.push(`Filter: ${pick(FILTER)}.`);
    lines.push(`Modulation: ${pick(MODULATION)}.`);
    lines.push(`Texture: ${pick(TEXTURE)}.`);
    lines.push(`Space: ${pick(SPACE)}.`);
    lines.push(`Chords: ${pick(CHORDS)}.`);
    lines.push(`Sequence: ${pick(SEQUENCE)}.`);
    lines.push(`Groove: ${pick(GROOVE)}.`);
    lines.push("");
    lines.push("");
  }

  return lines.join("\n");
}

// ── Cloudflare Worker entry point ─────────────────────────────────────────────

export default {
  async fetch(_request: Request): Promise<Response> {
    const score = generateScore();
    return new Response(score, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  },
} satisfies ExportedHandler;
