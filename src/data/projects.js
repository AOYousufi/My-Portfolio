// Single source of truth for project listings, case studies and route smoke checks.
// Every claim here is taken from the project's own repositories (README, docs,
// tests and git history). If something isn't documented there, it isn't here.
export const PROJECTS = [
  {
    id: 'nc-news',
    path: '/projects/nc-news',
    title: 'NC News',
    subtitle: 'Community publishing platform',
    description: 'A full-stack news and discussion platform with accounts, publishing, search, voting, saved articles, notifications and moderation.',
    summary: 'I took a Northcoders news API and added accounts, publishing and moderation. I wrote a test to make sure someone couldn’t comment under another user’s name.',
    overview: 'An end-to-end React and Express application backed by PostgreSQL. It began as the Northcoders news API exercise; I have since extended both the API and the React client into a publishing platform with accounts, drafts, revisions, follows, notifications and a moderation queue.',
    problem: 'The bootcamp version of NC News was a read-mostly API with trusted usernames in request bodies. Turning it into something people could actually publish on meant real identity, ownership rules, deletion that does not destroy history, and a schema that could change without wiping production data.',
    contribution: 'Solo. The backend started from the Northcoders starter repository; everything beyond the course brief, and all of the React client, is my work.',
    team: 'Solo, on a Northcoders starter',
    highlights: [
      'Authentication, account profiles and server-enforced ownership for publishing and discussion.',
      'Search, trending topics, personalised feeds, article collections and notifications.',
      'Soft deletion, moderation history, database migrations and structured error handling.',
      'Automated PostgreSQL integration tests, browser journeys and accessibility checks.',
    ],
    decisions: [
      {
        title: 'Identity comes from the token, never the request body',
        body: 'Protected routes read the username from a signed bearer token. A client can send any username it likes; the API ignores it. Hiding a button in the UI is never treated as authorisation.',
      },
      {
        title: 'Delete without losing history',
        body: 'Articles get a deleted_at timestamp and disappear from public reads. Deleted comments become [deleted] tombstones so reply threads stay intact and moderation reports can still point at them.',
      },
      {
        title: 'Keep discovery in PostgreSQL',
        body: 'Search, Hot ranking, trending topics, recommendations and personalised feeds are SQL queries over votes, comments, follows and recency. No search or recommendation service to pay for or keep in sync.',
      },
      {
        title: 'Migrations instead of reseeding',
        body: 'Schema changes ship as numbered migrations tracked in a schema_migrations table. Destructive seeding is limited to development and test databases.',
      },
    ],
    challenges: [
      {
        title: 'A rate limit you could dodge by changing an ID',
        body: 'Posting to /articles/1, /articles/2 and /articles/3 each got a fresh quota, so the write limit could be bypassed by changing the ID. The limiter now shares one quota per client across everything under its mount point, and a regression test proves the third write to three different articles is refused.',
      },
      {
        title: 'Two limiters sharing one bucket',
        body: 'With two limiters mounted on the same path, one could use up the other\'s quota. Each limiter instance now keeps its own buckets, again with a test that fails if they leak into each other.',
      },
      {
        title: '@mentions next to punctuation',
        body: 'Handles written as "(@sam)" or "@sam," were missed, and some longer names matched only partially. The parser was fixed, then unit tests were added for punctuation, email addresses, duplicates and hyphenated or long usernames.',
      },
    ],
    quality: [
      '173 Jest and Supertest test cases, run against a real PostgreSQL database rather than mocks.',
      'GitHub Actions runs migrations twice on every push to prove they are idempotent, then the full suite.',
      'The React client has Playwright journeys for sessions, search, drafts, votes, follows and moderation, plus axe-core accessibility checks.',
      '/healthz and /readyz endpoints, an X-Request-Id on every response and structured request logs.',
    ],
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Jest', 'Playwright'],
    system: {
      client: 'React + Vite client',
      api: 'Express API',
      stores: ['PostgreSQL'],
      caption: 'The React client calls the Express API over HTTPS with a bearer token. The API owns every rule and talks to PostgreSQL with parameterised SQL.',
    },
    github: 'https://github.com/AOYousufi/NC-News-BE',
    repositories: [
      { label: 'Frontend source', url: 'https://github.com/AOYousufi/NC-news-FE' },
      { label: 'Backend source', url: 'https://github.com/AOYousufi/NC-News-BE' },
    ],
    live: 'https://nc-news-sultan.netlify.app/',
    category: 'Full stack',
    collaboration: 'Personal full-stack project expanded from Northcoders coursework.',
    hasTrace: true,
  },
  {
    id: 'virtual-exhibition',
    path: '/projects/virtual-exhibition',
    title: 'Virtual Exhibition',
    subtitle: 'Museum collections, searched together',
    description: 'A museum-discovery web app that searches the Harvard Art Museums and Victoria & Albert Museum collections at once, and lets visitors curate their own exhibitions.',
    summary: 'I built one search for the Harvard and V&A collections. If one museum’s API goes down, you can still browse results from the other.',
    overview: 'A React app backed by a small Express service. The service queries the Harvard Art Museums and V&A APIs, merges the results into one shape and keeps the Harvard API key off the client. Visitors browse, filter and save artworks into their own exhibitions.',
    problem: 'Two museum APIs with different schemas, paging and failure modes, and one of them needs a secret key. The frontend should see one consistent list of artworks and never hold the key.',
    contribution: 'Frontend and backend. Every commit on both repositories is mine.',
    team: 'Frontend and backend, on a collaborative project',
    highlights: [
      'Searches the Harvard Art Museums and V&A collections through one backend endpoint.',
      'Filtering, sorting and URL-based pagination, so a refresh keeps your place.',
      'Curated exhibitions stored in the browser, with JSON export and restore.',
    ],
    decisions: [
      {
        title: 'Keep the API key on the server',
        body: 'The Harvard API needs a key, and anything bundled into a React app is public. The Express service makes those calls server-side, so the frontend only ever talks to my API.',
      },
      {
        title: 'Partial results beat an error page',
        body: 'If one museum is down, /api/all-artworks still returns the other museum\'s results. Only when both fail does it answer 503.',
      },
      {
        title: 'Honest about local storage',
        body: 'There are no accounts, so exhibitions live in the browser. The app says so plainly, and lets you export collections as JSON before you clear your data or switch devices.',
      },
    ],
    challenges: [
      {
        title: 'Two APIs, one page of results',
        body: 'Each request fetches exactly one page from each museum, so moving to the next page never repeats artworks that were already shown.',
      },
      {
        title: 'Validating input before it reaches someone else\'s API',
        body: 'Search terms are trimmed and capped at 150 characters, page numbers must be positive integers up to 10,000, and invalid input gets a 400 before any museum is contacted.',
      },
    ],
    quality: [
      'GitHub Actions runs lint and a production build on the frontend, and syntax and input-validation tests on the API.',
      'After a technical review I improved keyboard and screen-reader labels, colour contrast, small-screen layout and added a 404 route.',
      'The README states what the tests do not cover: they never call the real museum APIs.',
    ],
    stack: ['React', 'Node.js', 'Express', 'REST APIs', 'CSS3'],
    system: {
      client: 'React client',
      api: 'Express service',
      stores: ['Harvard Art Museums API', 'V&A Collections API'],
      caption: 'The React client only talks to the Express service. The service queries both museum APIs, merges their results and keeps the Harvard key on the server.',
    },
    github: 'https://github.com/AOYousufi/Virtual-Exhibition',
    repositories: [
      { label: 'Frontend source', url: 'https://github.com/AOYousufi/Virtual-Exhibition' },
      { label: 'Backend source', url: 'https://github.com/AOYousufi/SE-Exhibiton-BE' },
    ],
    live: 'https://mueseumexhibition.netlify.app/',
    category: 'Full stack',
    collaboration: 'Collaborative project.',
  },
  {
    id: 'my-plants',
    path: '/projects/my-plants',
    title: 'My Plants',
    subtitle: 'React Native plant care',
    description: 'A collaborative React Native plant-care app with accounts, plant collections and watering reminders supported by a MongoDB API.',
    summary: 'Four of us built a plant-care app. I worked on the React Native app and made most of my contributions to the API behind it.',
    overview: 'A mobile app for keeping plants alive: identify a plant from a photo, add it to your collection, log waterings and get reminders. The Expo app talks to an Express and MongoDB API.',
    problem: 'Plant care is a schedule people forget. The app needed accounts, a per-user collection, a watering history and reminders, built by a team of four in a bootcamp project phase.',
    contribution: 'Team of four. I was the largest contributor to the Express and MongoDB API (34 of its 55 commits) and also contributed to the React Native app (29 of 197 commits).',
    team: 'Team of four',
    highlights: [
      'Plant tracking and collections with user account support.',
      'Watering reminders and plant identification functionality.',
      'Mobile development using React Native and Expo with API integration.',
    ],
    decisions: [
      {
        title: 'Collections nested under the user',
        body: 'Plant routes live under /api/users/:username/plants, so the URL always says whose collection is being read or changed.',
      },
      {
        title: 'Events, not just state',
        body: 'Watering is its own endpoint that records an event, and a plant that dies moves to a "graveyard" rather than being deleted, so history is kept.',
      },
    ],
    challenges: [],
    quality: [
      'API integration tests with Jest and Supertest.',
    ],
    stack: ['React Native', 'Expo', 'Express', 'MongoDB'],
    system: {
      client: 'Expo app (React Native)',
      api: 'Express API',
      stores: ['MongoDB', 'Plant ID service'],
      caption: 'The Expo app calls the Express API for accounts, plants and watering. Plant identification sends a photo to a machine-learning recognition service.',
    },
    github: 'https://github.com/AOYousufi/my-plants-FE',
    repositories: [
      { label: 'Mobile source', url: 'https://github.com/AOYousufi/my-plants-FE' },
      { label: 'Backend source', url: 'https://github.com/AOYousufi/my-plants-BE' },
    ],
    live: null,
    demo: { label: 'Northcoders project page', url: 'https://northcoders.com/project-phase/my-plants-app' },
    category: 'Mobile',
    collaboration: 'Collaborative project; source repositories available.',
  },
];

export function findProjectById(id) {
  return PROJECTS.find((project) => project.id === id);
}
