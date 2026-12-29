/* Everything the site says about Meet and the projects. Edit here; the pages read from this file. */

/* When the internship can start. Every sentence, the page descriptions and the email subject use it. */
export const internship = { from: 'January 2027', graduates: '2027' };

export const person = {
  name: 'Meet Mehta',
  email: 'mehtameet685@gmail.com',
  github: 'https://github.com/meetmehta0685',
  linkedin: 'https://www.linkedin.com/in/meet-mehta685',
  resumes: [
    { name: 'Full-stack résumé', short: 'Full-stack', href: '/resume/', pdf: 'Meet_Mehta_FullStack.pdf' },
    { name: 'SDE résumé', short: 'SDE', href: '/resume/sde/', pdf: 'Meet_Mehta_SDE.pdf' },
  ],
};

export type Project = {
  slug: string;
  name: string;
  kind: string;
  /* the line in the list on the home page */
  line: string;
  /* what it is for, in one sentence */
  purpose: string;
  /* what the picture shows, in words */
  picture: string;
  signIn?: string;
  steps: string[];
  /* `marks` are circled in red pen, in pixels of the 1256 by 785 picture. Phones show only the `close` part of it. */
  shot?: { src: string; alt: string; note?: string; marks?: { x: number; y: number; w?: number; h?: number }[]; close?: { x: number; y: number; w: number; h: number } };
  live?: string;
  code: string;
  /* files worth opening first: a path in the repository, and what is in it */
  read: { path: string; what: string }[];
  stack: string[];
  limits: string[];
};

export const projects: Project[] = [
  {
    slug: 'clipsync',
    name: 'ClipSync',
    kind: 'Encrypted clipboard sync',
    line: 'Copy on one device, paste on another',
    purpose: 'Copy text, an image or a file on one laptop and paste it on another about a second later.',
    picture: 'A line copied on the Mac arrives on the phone, one tap from its clipboard.',
    code: 'https://github.com/meetmehta0685/Clipboard-Sync',
    steps: [
      'You copy something. A Go program on the laptop notices and encrypts it with XChaCha20-Poly1305, using a key only your own devices have.',
      'It goes straight to laptops on the same network, and through a relay to everything else.',
      'The relay stores what it cannot read, so a laptop that was asleep can catch up.',
      'The other laptop decrypts the clip and puts it on its clipboard. If two copies cross, Lamport clocks make every device settle on the same one.',
    ],
    read: [
      { path: 'internal/crypto/crypto.go', what: 'How a clip is encrypted' },
      { path: 'internal/engine/engine.go', what: 'How devices agree on the latest clip' },
      { path: 'web/test/vectors.test.ts', what: 'Tests that Go and the browser can read each other’s clips' },
      { path: '.github/workflows/ci.yml', what: 'The checks that run on every push' },
    ],
    stack: ['Go', 'WebSockets', 'Noise', 'mDNS', 'SQLite', 'Next.js', 'Docker'],
    limits: [
      'Phones cannot watch the clipboard in the background, so the phone app sends on a tap.',
      'Only the macOS clipboard has run on real hardware so far.',
      'The relay keeps its recent clips in memory and clears them on a restart.',
    ],
  },
  {
    slug: 'preproom',
    name: 'PrepRoom',
    kind: 'AI mock interviews',
    line: 'Mock interviews that follow up on your answers',
    purpose: 'Practise an interview with an AI that has read your résumé, or with a friend in a private video room.',
    picture: 'The next question quotes the last answer.',
    signIn: 'You need a Google account to sign in.',
    live: 'https://prepwithpeers.vercel.app/',
    code: 'https://github.com/meetmehta0685/PrepRoom',
    steps: [
      'You choose a track and a level, then add your résumé and the role you want.',
      'The AI asks five questions, one at a time. Each new one uses your résumé and your earlier answers.',
      'You type, speak or write code. Speech is turned into text, and the code editor supports five languages.',
      'You get a report with a score, strengths, gaps and a sample answer for each question.',
    ],
    shot: {
      src: '/shots/preproom.webp',
      alt: 'PrepRoom home page with a choice of an AI interviewer or a peer interviewer',
      note: 'I circled what makes each interview different. The questions come from your résumé, the role you want and what you have already said.',
      marks: [{ x: 754, y: 324, w: 186, h: 32 }],
      close: { x: 648, y: 196, w: 380, h: 237 },
    },
    read: [
      { path: 'src/lib/ai-interviewer.ts', what: 'How each question and the report are made' },
      { path: 'tests/ai-interviewer.test.ts', what: 'Tests for the questions and reports' },
    ],
    stack: ['Next.js', 'TypeScript', 'Groq', 'Whisper', 'LiveKit', 'Prisma', 'Neon', 'Auth.js'],
    limits: [
      'Code answers are read by the AI. They are not run.',
      'When the AI service is unavailable, questions come from a fixed list and do not follow your answers.',
      'Each account can hold one live peer meeting at a time.',
    ],
  },
  {
    slug: 'food-rescue-network',
    name: 'Food Rescue Network',
    kind: 'Surplus food for NGOs',
    line: 'Offers surplus food to the three nearest NGOs',
    purpose: 'Gets surplus food from a donor to a nearby NGO, with a volunteer to carry it.',
    picture: 'An NGO accepts the food, and a volunteer sets off to collect it.',
    signIn: 'You need an account to use it.',
    live: 'https://food-ngo-beta.vercel.app/',
    code: 'https://github.com/meetmehta0685/food-ngo',
    steps: [
      'A donor reports the food and puts a pin on the map.',
      'The three nearest NGOs that serve that spot are asked. The first to accept takes it.',
      'The nearest free volunteer is offered the trip. If they do not answer in time, the next one is asked.',
      'The donor gives the volunteer a one-time code, which confirms the pickup.',
      'Donor and NGO follow the trip on one map and one timeline.',
    ],
    shot: {
      src: '/shots/harvest.webp',
      alt: 'Food Rescue Network home page showing the five steps of a food pickup',
      note: 'I circled the two rules behind a match. Up to three NGOs are asked, and the first to accept takes the food.',
      marks: [{ x: 989, y: 276, w: 156, h: 38 }, { x: 996, y: 362, w: 168, h: 38 }],
      close: { x: 864, y: 146, w: 384, h: 240 },
    },
    read: [
      { path: 'lib/matching/match-ngos.ts', what: 'How the three NGOs are chosen, in 34 lines' },
      { path: 'lib/rescue/service.ts', what: 'Offers, pickup codes and delivery' },
      { path: 'tests/unit/rescue-status.test.ts', what: 'Tests for the stages of a rescue' },
    ],
    stack: ['Next.js', 'Prisma', 'Neon', 'Auth.js', 'MapLibre', 'Ably'],
    limits: [
      'Distance decides the match. Food type and NGO capacity are left to the people involved.',
      'Expired offers are cleared on the next signed-in request, since there is no separate worker.',
    ],
  },
  {
    slug: 'go-reverse-proxy',
    name: 'Go Reverse Proxy',
    kind: 'Traffic control for a web server',
    line: 'Forwards, limits and logs requests to a server',
    purpose: 'Stands in front of a web server, forwards its requests, and gives each one a deadline and an ID.',
    picture: 'One request ID, seen by the client, in the log and by the server.',
    code: 'https://github.com/meetmehta0685/ReverseProxy',
    steps: [
      'A request comes in and gets an ID, unless it already has one.',
      'If you set a limit, requests over it get a 429 that says when to try again.',
      'The rest go on to the server with the ID attached. Each has 15 seconds to finish, unless you set another deadline.',
      'The answer goes back with the same ID, and the request is written to a JSON log.',
      'After five errors in a row a circuit breaker opens. The proxy stops asking the server for ten seconds, then lets one request through to check.',
    ],
    read: [
      { path: 'internal/proxy/proxy.go', what: 'The path of a request from start to finish' },
      { path: 'internal/proxy/circuit_breaker.go', what: 'When to stop asking the server, and when to try again' },
      { path: 'internal/proxy/proxy_test.go', what: 'Tests for forwarding, limits and deadlines' },
      { path: '.github/workflows/ci.yml', what: 'The checks that run on every push' },
    ],
    stack: ['Go', 'net/http', 'slog', 'Prometheus', 'Docker', 'GitHub Actions'],
    limits: [
      'It forwards to one server only.',
      'The limit is shared by all clients and kept in memory, so each copy of the proxy counts its own.',
      'Requests that clients cancel count as errors.',
      'It has no HTTPS or sign-in of its own and needs something in front that does.',
    ],
  },
  {
    slug: 'ieltsprep-ai',
    name: 'IELTSPrep AI',
    kind: 'Exam practice with AI',
    line: 'IELTS practice, with your writing marked',
    purpose: 'Timed IELTS practice in all four skills, with corrected writing and a live voice examiner.',
    picture: 'An essay gets its corrections and a score on each of the exam’s four criteria.',
    signIn: 'You need an account to take a test. Google or an email address works.',
    live: 'https://ieltsprep-ai.vercel.app/',
    code: 'https://github.com/meetmehta0685/ielts-platform',
    steps: [
      'You pick a skill and take a timed test, or sit a full mock exam.',
      'Reading and listening answers are checked and turned into a band.',
      'Essays are marked by an AI on the exam’s four criteria. You get each score, the corrected sentences and an improved version.',
      'In the mock exam, a voice examiner holds the three-part speaking interview with you.',
      'Every attempt is saved, and a weekly plan is built from your target band, exam date and weak areas.',
    ],
    shot: {
      src: '/shots/ielts.webp',
      alt: 'IELTSPrep home page with sample listening and reading questions',
      note: 'I circled the answer to question 9. The reason is right under it: the passage gives no figures on format.',
      marks: [{ x: 1118, y: 653, w: 98, h: 44 }],
      close: { x: 562, y: 568, w: 612, h: 190 },
    },
    read: [
      { path: 'backend/src/controllers/writingController.ts', what: 'How an essay is marked' },
      { path: 'backend/src/services/ai.ts', what: 'How it moves to another AI model when one is busy' },
      { path: 'agent/src/agent.ts', what: 'The voice examiner' },
    ],
    stack: ['Next.js', 'Express', 'TypeScript', 'Supabase', 'Groq', 'Whisper', 'LiveKit'],
    limits: [
      'Bands are practice estimates and not official IELTS scores.',
      'Practice answers are scored from a transcript, so the pronunciation band is a rough guide.',
      'The AI runs on free tiers. If every model is busy, learners are asked to try again in a minute.',
    ],
  },
  {
    slug: 'resqroute',
    name: 'ResQRoute',
    kind: 'Emergency route planning',
    line: 'Finds an emergency route through heavy traffic',
    purpose: 'Compares the fastest road route with one chosen for the traffic and urgency you set.',
    picture: 'Two real routes across Ahmedabad. In heavy traffic, the emergency route costs less.',
    live: 'https://resqroute-flame.vercel.app/',
    code: 'https://github.com/meetmehta0685/ResQRoute',
    steps: [
      'You pick a starting point and an incident, then set how heavy the traffic is and how urgent the call is.',
      'A routing service returns a few real road routes. Dijkstra’s algorithm picks the one with the shortest drive time.',
      'Fuzzy rules add a time penalty to each route for traffic, risk and urgency.',
      'Thirty simulated ants search for the lowest total cost over 80 rounds.',
      'Both routes appear on the map with their times, costs and the rules that mattered most.',
    ],
    shot: {
      src: '/shots/resqroute.webp',
      alt: 'ResQRoute comparing a normal route and an emergency route on a map of Ahmedabad',
      note: 'I circled the two model costs. In heavy traffic, the emergency route costs 10 minutes where the normal route costs 16. Lower is better.',
      marks: [{ x: 1145, y: 322 }, { x: 1145, y: 420 }],
      close: { x: 926, y: 256, w: 304, h: 190 },
    },
    read: [
      { path: 'lib/algorithms/fuzzy.ts', what: 'The eight rules for traffic, risk and urgency' },
      { path: 'lib/algorithms/aco.ts', what: 'The ant colony search' },
      { path: 'lib/routing/live-comparison.test.ts', what: 'Tests for the comparison on live routes' },
    ],
    stack: ['Next.js', 'TypeScript', 'MapLibre', 'OSRM', 'OpenStreetMap', 'Vitest'],
    limits: [
      'Traffic is simulated. You set the level, and the app assumes the fastest route is the most congested.',
      'On the live map the ants choose between a few complete routes. They do not search every road.',
      'It is a demo on free public map services, not a certified dispatch or navigation system.',
    ],
  },
  {
    slug: 'aurum-qms',
    name: 'AurumQMS',
    kind: 'Hospital and hotel operations',
    line: 'Queues, records and rooms in one app',
    purpose: 'Runs a hospital’s queues, records and pharmacy beside a hotel’s rooms and guest requests.',
    picture: 'A patient sees their token and how many people are ahead.',
    signIn: 'You need an account. New ones are for patients or guests, and an admin assigns staff roles.',
    live: 'https://aurum-qms.vercel.app/',
    code: 'https://github.com/meetmehta0685/AurumQMS',
    steps: [
      'A patient books a free time with a doctor. The database allows one booking for each doctor and time.',
      'The booking gets the next token for that doctor and day, even when two arrive together.',
      'The patient’s queue page shows the current token and how many people are ahead.',
      'Doctors, the lab and the pharmacy work on the same record, up to a discharge PDF.',
      'On the hotel side, staff assign rooms and answer guest requests.',
    ],
    shot: {
      src: '/shots/aurum.webp',
      alt: 'AurumQMS home page with a tab for each of its seven roles',
      note: 'I circled the two halves. Care is the hospital and stay is the hotel, and seven roles share the one app.',
      marks: [{ x: 531, y: 274, w: 176, h: 84 }, { x: 829, y: 274, w: 164, h: 84 }],
      close: { x: 290, y: 150, w: 680, h: 280 },
    },
    read: [
      { path: 'supabase/migrations/20260101000300_access_and_queue.sql', what: 'Bookings and tokens, handled by the database' },
      { path: 'app/(dashboard)/patient/queue/page.tsx', what: 'The patient’s queue page' },
      { path: 'lib/auth/roles.ts', what: 'What each role can open' },
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Zod', 'pdf-lib'],
    limits: [
      'The patient queue refreshes every 30 seconds, so it can be slightly behind.',
      'The wait time assumes 15 minutes for each patient.',
      'The discharge PDF is one page and lists up to eight lab reports and ten medicines.',
    ],
  },
  {
    slug: 'nine-oclock-quiz',
    name: 'Nine O’Clock Quiz',
    kind: 'Live quiz game',
    line: 'A live quiz that everyone answers at once',
    purpose: 'Everyone gets the question at the same moment and has ten seconds to answer it on their phone.',
    picture: 'A player taps Mars, the time runs out, and the points take them to first place.',
    live: 'https://live-quiz-orcin.vercel.app/',
    code: 'https://github.com/meetmehta0685/LIVE-QUIZ',
    steps: [
      'The host types a topic or uploads a chapter. AI drafts the questions, and the host edits them before the game.',
      'Players scan a QR code and type a name. Nobody needs an account.',
      'Each question is sent out early with a start time, so every phone shows it at the same moment.',
      'After ten seconds the server closes the question. It counts each player’s first answer and refuses repeats.',
      'A right answer scores more when it is faster. A player who loses the connection comes back to the same score and question.',
    ],
    shot: {
      src: '/shots/quiz.webp',
      alt: 'Nine O’Clock Quiz host screen after a question, with the right answer, the count for each option and the leaderboard',
      note: 'I circled the top two scores. They are seven points apart, because a right answer is worth more when it is faster.',
      marks: [{ x: 1134, y: 219, w: 76, h: 42 }, { x: 1134, y: 267, w: 76, h: 42 }],
      close: { x: 844, y: 140, w: 340, h: 212 },
    },
    read: [
      { path: 'server/src/store/RedisStore.ts', what: 'How an answer is checked and scored in one step' },
      { path: 'server/src/engine/QuizEngine.ts', what: 'The rules of the game' },
      { path: 'server/test/engine.test.ts', what: 'Tests that run on both the memory store and Redis' },
      { path: 'server/scripts/loadtest.ts', what: 'A test with hundreds of players answering at once' },
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Socket.IO', 'Redis', 'PostgreSQL', 'OpenRouter'],
    limits: [
      'The live site runs on one server and keeps games in memory, so a restart ends any game in progress.',
      'Questions reach phones 1.5 seconds early. Early answers are refused, but a changed app could read them in that time.',
      'The questions come from free AI models, which can be slow or wrong. The host has to check them.',
    ],
  },
];

/* As listed on the SDE résumé. The full-stack one has its own list. */
export const skills = [
  { label: 'Languages', items: 'Go, TypeScript, JavaScript, Python, C' },
  { label: 'Frontend', items: 'React, Next.js, Tailwind CSS, HTML, CSS' },
  { label: 'Backend', items: 'Node.js, Express.js, Hono, FastAPI, REST APIs, WebSockets' },
  { label: 'Data', items: 'PostgreSQL, Supabase, Neon, Prisma, MongoDB, SQLite' },
  { label: 'AI and realtime', items: 'Groq, Whisper, LiveKit, Ably' },
  { label: 'Tools', items: 'AWS, Docker, Git, GitHub, Vercel' },
];
