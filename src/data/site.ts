/* Everything the site says about the projects. Edit here; the pages and the 3D stage read from this file. */

export const person = {
  name: 'Meet Mehta',
  email: 'mehtameet685@gmail.com',
  github: 'https://github.com/meetmehta0685',
  linkedin: 'https://www.linkedin.com/in/meet-mehta685',
  resumes: [
    { name: 'Full-stack résumé', href: '/Meet_Mehta_FullStack.pdf' },
    { name: 'SDE résumé', href: '/Meet_Mehta_SDE.pdf' },
  ],
  /* The opening portrait: a cut-out with a transparent background, in public/. */
  photo: { src: '/meet.webp', width: 704, height: 784 },
};

/* One plate in the 3D stack, top to bottom. `fault` makes it breakable: the plate drops out,
   then `spare` slides in to replace it. Every recovery describes what the real project does. */
export type Fault = { action: string; broken: string; recovered: string; spare: string };
export type Layer = { id: string; name: string; role: string; fault?: Fault };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  card: string;
  /* What the top plate shows when there is no screenshot. */
  face?: string[];
  layers: Layer[];
  h1: string;
  lead: string;
  shot?: { src: string; alt: string };
  live?: string;
  code: string;
  facts: { label: string; value: string }[];
  built: { title: string; text: string }[];
  stack: string[];
  limitsTitle: string;
  limits: string[];
};

export const projects: Project[] = [
  {
    slug: 'harvest-relay',
    name: 'Harvest Relay',
    kind: 'Food rescue platform',
    card: 'Donors report surplus food, the three nearest NGOs are asked, and a volunteer is tracked to the door.',
    layers: [
      { id: 'app', name: 'Harvest Relay', role: 'The live app' },
      { id: 'dispatch', name: 'Dispatch', role: 'Finds a volunteer',
        fault: { action: 'Let an offer expire', broken: 'The volunteer never answered, so the offer expired.', spare: 'Next volunteer', recovered: 'The next volunteer is asked, and the donation stays active.' } },
      { id: 'realtime', name: 'Live updates', role: 'Sends every change',
        fault: { action: 'Lose an update', broken: 'A status update never arrived.', spare: 'Sent again', recovered: 'The database kept the update and retries until it is delivered.' } },
      { id: 'database', name: 'Database', role: 'Keeps every donation' },
    ],
    h1: 'Harvest Relay, a food rescue platform',
    lead: 'Donors, NGOs and volunteers each get their own flow, from a pin on the map to a pickup confirmed by a one-time code.',
    shot: { src: '/shots/harvest.webp', alt: 'Food Rescue Network home page showing the five steps of a food pickup' },
    live: 'https://food-ngo-beta.vercel.app/',
    code: 'https://github.com/meetmehta0685/food-ngo',
    facts: [
      { label: 'User roles', value: '3' },
      { label: 'NGOs asked', value: '3 nearest' },
      { label: 'Pickup check', value: 'One-time code' },
    ],
    built: [
      { title: 'Matches the nearest NGOs', text: 'A donation goes to the three closest NGOs, and the first to accept takes it.' },
      { title: 'Reassigns late volunteers', text: 'Volunteer offers expire. The next volunteer is asked while the donation stays active.' },
      { title: 'Shares one live timeline', text: 'Donor and NGO follow the same map and a status log that cannot be edited.' },
      { title: 'Retries missed updates', text: 'Realtime events go out through Ably, and the database keeps each one until it is delivered.' },
    ],
    stack: ['Next.js', 'Prisma', 'Neon', 'Auth.js', 'MapLibre', 'Ably'],
    limitsTitle: 'Known limits of Harvest Relay',
    limits: [
      'Distance decides the match. Food type and NGO capacity are left to the people involved.',
      'Expired offers are cleared on the next signed-in request, since there is no separate worker.',
      'The live site still carries its earlier name, Food Rescue Network.',
    ],
  },
  {
    slug: 'clipsync',
    name: 'ClipSync',
    kind: 'Encrypted clipboard sync',
    card: 'Copy on one laptop and paste on another about a second later. The relay in between stores only ciphertext.',
    face: ['Copied on the laptop', 'git clone github.com/', 'meetmehta0685/Clipboard-Sync'],
    layers: [
      { id: 'laptop', name: 'Laptop', role: 'Copies and encrypts' },
      { id: 'direct', name: 'Direct link', role: 'Laptop to laptop',
        fault: { action: 'Cut the direct link', broken: 'The laptops can no longer reach each other directly.', spare: 'Relay route', recovered: 'The clip takes the relay instead, still encrypted.' } },
      { id: 'relay', name: 'Relay', role: 'Stores only ciphertext',
        fault: { action: 'Drop some chunks', broken: 'Pieces of a large image went missing on the way.', spare: 'Chunks sent again', recovered: 'The receiver asks for the missing chunks and rebuilds the image.' } },
      { id: 'phone', name: 'Phone app', role: 'Decrypts on the device' },
    ],
    h1: 'ClipSync, an encrypted clipboard sync',
    lead: 'A Go daemon syncs text, images and files between laptops, and a web app brings the same clips to a phone. Clips are encrypted before they leave the device.',
    code: 'https://github.com/meetmehta0685/Clipboard-Sync',
    facts: [
      { label: 'Written in', value: 'Go, Next.js' },
      { label: 'Sync time', value: 'About a second' },
      { label: 'Image chunks', value: '256 KiB' },
    ],
    built: [
      { title: 'Encrypts every clip', text: 'XChaCha20-Poly1305 covers the clip and authenticates its header, so the relay cannot read or splice it.' },
      { title: 'Connects laptops directly', text: 'Devices on one network find each other with mDNS and talk over Noise IK. A relay covers the rest.' },
      { title: 'Orders clips the same everywhere', text: 'Lamport clocks settle which copy came last, so every device ends on the same clip.' },
      { title: 'Recovers lost chunks', text: 'Large images travel in pieces. A simulated test sends 60 chunks, drops 30% and still rebuilds the image.' },
    ],
    stack: ['Go', 'WebSockets', 'Noise', 'mDNS', 'SQLite', 'Next.js', 'Docker'],
    limitsTitle: 'Known limits of ClipSync',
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
    card: 'Five questions built from your résumé and target role, answered in text, voice or code, then a scored report.',
    layers: [
      { id: 'app', name: 'PrepRoom', role: 'The live app' },
      { id: 'ai', name: 'AI interviewer', role: 'Asks and scores',
        fault: { action: 'Take the AI offline', broken: 'The AI service stopped answering mid-interview.', spare: 'Curated questions', recovered: 'Curated questions and reports take over, so the interview goes on.' } },
      { id: 'answers', name: 'Voice and code', role: 'Whisper, Monaco' },
      { id: 'reports', name: 'Reports', role: 'Private to their owner' },
    ],
    h1: 'PrepRoom, a mock interview platform',
    lead: 'Candidates practise with an AI interviewer that reads their résumé and target role, or invite a friend into a private video room.',
    shot: { src: '/shots/preproom.webp', alt: 'PrepRoom home page with a choice of an AI interviewer or a peer interviewer' },
    live: 'https://prepwithpeers.vercel.app/',
    code: 'https://github.com/meetmehta0685/PrepRoom',
    facts: [
      { label: 'Interview tracks', value: '6' },
      { label: 'Experience levels', value: '3' },
      { label: 'Scored on', value: '5 dimensions' },
    ],
    built: [
      { title: 'Adapts each question', text: 'Follow-ups use earlier answers and submitted code as well as the résumé and role.' },
      { title: 'Takes voice and code', text: 'Groq Whisper transcribes recordings, and Monaco runs the coding questions in five languages.' },
      { title: 'Scores every answer', text: 'Each question gets strengths, gaps and a benchmark answer. Only the report owner can download the PDF.' },
      { title: 'Keeps working without AI', text: 'Curated questions and reports take over when the AI service is unavailable.' },
    ],
    stack: ['Next.js', 'TypeScript', 'Groq', 'Whisper', 'LiveKit', 'Prisma', 'Neon', 'Auth.js'],
    limitsTitle: 'Known limits of PrepRoom',
    limits: [
      'Signing in needs a Google account.',
      'Each account can hold one live peer meeting at a time.',
      'A benchmark answer is a strong reference, and other good answers exist.',
    ],
  },
  {
    slug: 'resqroute',
    name: 'ResQRoute',
    kind: 'Emergency route planning',
    card: 'Compares the fastest road route with one scored for the traffic and urgency you set, then explains the choice.',
    layers: [
      { id: 'app', name: 'ResQRoute', role: 'The live app' },
      { id: 'scoring', name: 'Route scoring', role: 'Traffic and urgency',
        fault: { action: 'Add heavy traffic', broken: 'Heavy traffic was set, so the fastest route now scores badly.', spare: 'Another route', recovered: 'An alternative with a better score is chosen, even though its normal drive time is longer.' } },
      { id: 'routes', name: 'Road routes', role: 'Drawn by OSRM',
        fault: { action: 'Return one route', broken: 'The routing service found only one route, so there was nothing to compare.', spare: 'Detour route', recovered: 'The app asks again through a point off to the side and compares that detour.' } },
      { id: 'places', name: 'Place search', role: 'OpenStreetMap' },
    ],
    h1: 'ResQRoute, an emergency route planner',
    lead: 'Pick a starting point and an incident, then set the traffic and urgency. ResQRoute draws the fastest route and an emergency route on a real map, side by side.',
    shot: { src: '/shots/resqroute.webp', alt: 'ResQRoute comparing a normal route and an emergency route on a map of Ahmedabad' },
    live: 'https://resqroute-flame.vercel.app/',
    code: 'https://github.com/meetmehta0685/ResQRoute',
    facts: [
      { label: 'Routes compared', value: '2' },
      { label: 'Scoring rules', value: '8' },
      { label: 'Automated tests', value: '52' },
    ],
    built: [
      { title: 'Finds the fastest route', text: 'Dijkstra’s algorithm picks the shortest drive time from the road routes OSRM returns.' },
      { title: 'Scores traffic and urgency', text: 'Fuzzy rules turn traffic, risk and urgency into a time penalty for each route.' },
      { title: 'Searches like an ant colony', text: 'Thirty simulated ants search for 80 rounds and settle on the lowest score. The same seed gives the same answer.' },
      { title: 'Explains its choice', text: 'Drive time, distance and score sit side by side, with the rules that mattered most.' },
    ],
    stack: ['Next.js', 'TypeScript', 'MapLibre', 'OSRM', 'OpenStreetMap', 'Vitest'],
    limitsTitle: 'Known limits of ResQRoute',
    limits: [
      'Traffic is simulated. You set the level, and the app assumes the fastest route is the most congested.',
      'On the live map the ants choose between a few complete routes. They do not search every road.',
      'It is a demo on free public map services, not a certified dispatch or navigation system.',
    ],
  },
  {
    slug: 'ieltsprep-ai',
    name: 'IELTSPrep AI',
    kind: 'Exam practice with AI',
    card: 'Timed practice for all four IELTS skills, a live voice examiner, and writing marked on the exam’s four criteria.',
    layers: [
      { id: 'app', name: 'IELTSPrep AI', role: 'The live app' },
      { id: 'marker', name: 'AI marker', role: 'Marks the writing',
        fault: { action: 'Use up the AI limit', broken: 'The AI model hit its request limit while marking.', spare: 'Next model', recovered: 'The same essay goes to the next model in line and still gets marked.' } },
      { id: 'voice', name: 'Examiner voice', role: 'Reads questions',
        fault: { action: 'Cut the voice', broken: 'The voice service stopped answering.', spare: 'Browser voice', recovered: 'The browser reads the question aloud instead.' } },
      { id: 'records', name: 'Records', role: 'Private to you' },
    ],
    h1: 'IELTSPrep AI, practice for the IELTS exam',
    lead: 'Learners sit timed Listening, Reading, Writing and Speaking tests, see an estimated band, and can take a full mock exam with a live AI examiner.',
    shot: { src: '/shots/ielts.webp', alt: 'IELTSPrep home page with sample listening and reading questions' },
    live: 'https://ieltsprep-ai.vercel.app/',
    code: 'https://github.com/meetmehta0685/ielts-platform',
    facts: [
      { label: 'Exam skills', value: 'All 4' },
      { label: 'Writing marked on', value: '4 criteria' },
      { label: 'Full mock', value: 'Live AI examiner' },
    ],
    built: [
      { title: 'Marks writing as it streams', text: 'Task 1 and Task 2 essays get a score on each criterion, corrected sentences and an improved answer.' },
      { title: 'Runs a live speaking test', text: 'A separate LiveKit agent holds a three-part spoken interview inside the full mock exam.' },
      { title: 'Switches AI models', text: 'When a model is rate-limited or down, the request moves along a list of models on Groq, then OpenRouter.' },
      { title: 'Plans the weeks ahead', text: 'A study plan is built from the target band, exam date and weak areas. Every attempt is saved to a private record.' },
    ],
    stack: ['Next.js', 'Express', 'TypeScript', 'Supabase', 'Groq', 'Whisper', 'LiveKit'],
    limitsTitle: 'Known limits of IELTSPrep AI',
    limits: [
      'Bands are practice estimates and not official IELTS scores.',
      'Practice answers are scored from a transcript, so the pronunciation band is a rough guide.',
      'The AI runs on free tiers. If every model is busy, learners are asked to try again in a minute.',
    ],
  },
  {
    slug: 'aurum-qms',
    name: 'AurumQMS',
    kind: 'Hospital and hotel operations',
    card: 'Hospital queues, records and pharmacy share one app with hotel rooms and guest requests. Each role sees only its own work.',
    layers: [
      { id: 'app', name: 'AurumQMS', role: 'The live app' },
      { id: 'booking', name: 'Appointments', role: 'One patient a slot',
        fault: { action: 'Double-book', broken: 'Two patients chose the same appointment time.', spare: 'Another time', recovered: 'The second booking is refused, and that patient is asked to pick another time.' } },
      { id: 'rooms', name: 'Rooms', role: 'Gives out rooms',
        fault: { action: 'Claim a room twice', broken: 'Two staff members asked for a room at the same moment.', spare: 'Next ready room', recovered: 'The second request skips the taken room and gets the next ready one.' } },
      { id: 'access', name: 'Access rules', role: 'Seven roles' },
    ],
    h1: 'AurumQMS, one app for hospital and hotel staff',
    lead: 'Patients book and follow their place in the queue, clinical teams handle records, lab work and discharge, and hotel staff assign rooms and answer guest requests.',
    shot: { src: '/shots/aurum.webp', alt: 'AurumQMS home page with a tab for each of its seven roles' },
    live: 'https://aurum-qms.vercel.app/',
    code: 'https://github.com/meetmehta0685/AurumQMS',
    facts: [
      { label: 'User roles', value: '7' },
      { label: 'Queue refresh', value: '30 seconds' },
      { label: 'Discharge notes', value: 'PDF' },
    ],
    built: [
      { title: 'Prevents double booking', text: 'The database allows one active booking per doctor and time. Cancelling frees the slot.' },
      { title: 'Numbers the queue safely', text: 'Tokens are given out in order for each doctor and day, even when bookings arrive together.' },
      { title: 'Assigns rooms without clashes', text: 'A room is locked while it is being assigned, so two staff members cannot give out the same one.' },
      { title: 'Keeps each role apart', text: 'Pages and database rows are both checked by role. If a role cannot be confirmed, the user goes back to sign-in.' },
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Zod', 'pdf-lib'],
    limitsTitle: 'Known limits of AurumQMS',
    limits: [
      'The patient queue refreshes every 30 seconds, so it can be slightly behind.',
      'New accounts are patients or guests. An admin has to assign every staff role.',
      'The discharge PDF is one page and lists up to eight lab reports and ten medicines.',
    ],
  },
];

/* As listed on the résumé. */
export const skills = [
  { label: 'Languages', items: 'Go, TypeScript, JavaScript, Python, C' },
  { label: 'Frontend', items: 'React, Next.js, Tailwind CSS, HTML, CSS' },
  { label: 'Backend', items: 'Node.js, Express.js, Hono, FastAPI, REST APIs, WebSockets' },
  { label: 'Data', items: 'PostgreSQL, Supabase, Neon, Prisma, MongoDB, SQLite' },
  { label: 'AI and realtime', items: 'Groq, Whisper, LiveKit, Ably' },
  { label: 'Tools', items: 'AWS, Docker, Git, GitHub, Vercel' },
];
