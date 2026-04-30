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

interface Track {
  number: number;
  name: string;
  mood: [string, string];
  instrument: string;
  filter: string;
  modulation: string;
  texture: string;
  space: string;
  chords: string;
  sequence: string;
  groove: string;
}

interface Score {
  albumTitle: string;
  bpm: string;
  tracks: Track[];
}

function generateScore(): Score {
  const albumTitle = randomName(8);
  const bpm = pick(BPM_RANGE);
  const trackCount = randInt(5, 11);
  const tracks: Track[] = [];

  for (let i = 1; i <= trackCount; i++) {
    tracks.push({
      number: i,
      name: randomName(randInt(5, 12)),
      mood: [pick(MOOD), pick(MOOD)],
      instrument: pick(INSTRUMENT),
      filter: pick(FILTER),
      modulation: pick(MODULATION),
      texture: pick(TEXTURE),
      space: pick(SPACE),
      chords: pick(CHORDS),
      sequence: pick(SEQUENCE),
      groove: pick(GROOVE),
    });
  }

  return { albumTitle, bpm, tracks };
}

// ── HTML renderer ─────────────────────────────────────────────────────────────

const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #1a1a1a;
    color: #c8c8c8;
    font-family: "Inter", "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
    line-height: 1.4;
    padding: 32px;
  }

  header {
    border-bottom: 1px solid #333;
    padding-bottom: 16px;
    margin-bottom: 24px;
    display: flex;
    align-items: baseline;
    gap: 24px;
  }

  h1 {
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #e8e8e8;
  }

  .bpm {
    font-size: 12px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #ff6400;
    font-weight: 500;
  }

  .tracks {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 2px;
  }

  .track {
    background: #222;
    padding: 14px 16px;
  }

  .track-header {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid #2e2e2e;
  }

  .track-number {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #555;
    text-transform: uppercase;
    min-width: 24px;
  }

  .track-name {
    font-size: 14px;
    font-weight: 600;
    color: #e8e8e8;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .params {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 3px 12px;
  }

  .param-key {
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #555;
    font-weight: 500;
    white-space: nowrap;
    padding-top: 1px;
  }

  .param-value {
    font-size: 13px;
    color: #b0b0b0;
  }

  .param-value.mood {
    color: #c8c8c8;
    font-style: italic;
  }
`;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHtml(score: Score): string {
  const trackHtml = score.tracks.map(t => `
    <div class="track">
      <div class="track-header">
        <span class="track-number">${t.number.toString().padStart(2, "0")}</span>
        <span class="track-name">${escapeHtml(t.name)}</span>
      </div>
      <div class="params">
        <span class="param-key">Mood</span>      <span class="param-value mood">${escapeHtml(t.mood[0])}, ${escapeHtml(t.mood[1])}</span>
        <span class="param-key">Instrument</span><span class="param-value">${escapeHtml(t.instrument)}</span>
        <span class="param-key">Filter</span>    <span class="param-value">${escapeHtml(t.filter)}</span>
        <span class="param-key">Modulation</span><span class="param-value">${escapeHtml(t.modulation)}</span>
        <span class="param-key">Texture</span>   <span class="param-value">${escapeHtml(t.texture)}</span>
        <span class="param-key">Space</span>     <span class="param-value">${escapeHtml(t.space)}</span>
        <span class="param-key">Chords</span>    <span class="param-value">${escapeHtml(t.chords)}</span>
        <span class="param-key">Sequence</span>  <span class="param-value">${escapeHtml(t.sequence)}</span>
        <span class="param-key">Groove</span>    <span class="param-value">${escapeHtml(t.groove)}</span>
      </div>
    </div>`).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(score.albumTitle)}</title>
  <style>${CSS}</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(score.albumTitle)}</h1>
    <span class="bpm">BPM ${escapeHtml(score.bpm)}</span>
  </header>
  <div class="tracks">
${trackHtml}
  </div>
</body>
</html>`;
}

// ── Cloudflare Worker entry point ─────────────────────────────────────────────

export default {
  async fetch(_request: Request): Promise<Response> {
    const score = generateScore();
    return new Response(renderHtml(score), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  },
} satisfies ExportedHandler;
