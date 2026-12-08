// A walkthrough of one real request in the NC News API:
//   POST /api/articles/:article_id/comments
// Code excerpts are shortened from the repository but otherwise verbatim.
// Status codes, messages and test names match the source at the time of writing.
const REPO = 'https://github.com/AOYousufi/NC-News-BE/blob/main/'

export const TRACE_ENDPOINT = 'POST /api/articles/:article_id/comments'

export const STEPS = [
  {
    id: 'app',
    name: 'App entry',
    file: 'app.js',
    url: `${REPO}app.js`,
    job: 'Parses the JSON body (100 kB limit), adds security headers and gives the request an ID that appears in every log line.',
    code: `app.use(cors(corsOptions));
app.use(securityHeaders);
app.use(express.json({ limit: "100kb" }));
app.use(requestLogger); // sets X-Request-Id`,
  },
  {
    id: 'rate',
    name: 'Write rate limit',
    file: 'middleware/rateLimit.js',
    url: `${REPO}middleware/rateLimit.js`,
    job: 'Counts writes per client. Reads are skipped. After 200 writes in 15 minutes it answers 429 itself, with a Retry-After header.',
    code: `// Share a quota across all routes under the same mounted limiter.
// Otherwise, changing an article or comment ID bypasses the write limit.
const bucketKey = limiterId + ":" + key + ":" + (req.baseUrl || "/");

if (existing.count > max) {
  res.set("Retry-After", String(retryAfterSeconds));
  return res.status(429).send({ msg: message });
}`,
  },
  {
    id: 'auth',
    name: 'Authentication',
    file: 'middleware/auth.js',
    url: `${REPO}middleware/auth.js`,
    job: 'Requires a bearer token, verifies its signature and expiry, and sets req.user from the token. Nothing else decides who the user is.',
    code: `if (!header || !header.startsWith("Bearer ")) {
  return next({ status: 401, msg: "Authentication required" });
}
try {
  const payload = verifyToken(token);
  req.user = { username: payload.sub };
  next();
} catch (error) {
  next({ status: 401, msg: "Invalid or expired token" });
}`,
  },
  {
    id: 'controller',
    name: 'Controller',
    file: 'Controllers/addNewComment.controller.js',
    url: `${REPO}Controllers/addNewComment.controller.js`,
    job: 'Rejects a missing or whitespace-only body, then calls the model with the username from the token, not from the request.',
    code: `if (typeof body !== "string" || body.trim().length === 0) {
  return next({ status: 400, msg: "Bad Request" });
}
const comment = await addComment(
  req.user.username, body.trim(), article_id, parent_comment_id
);
res.status(201).send({ Comment: comment });`,
  },
  {
    id: 'model',
    name: 'Model and SQL',
    file: 'Models/addComment.model.js',
    url: `${REPO}Models/addComment.model.js`,
    job: 'Checks the ID is a positive integer, confirms the article is published and not deleted, then inserts with parameterised SQL.',
    code: `const articleId = parsePositiveId(articleIdInput); // 400 if not
const articleResult = await db.query(
  "SELECT article_id, author FROM articles WHERE article_id = $1 AND status = 'published' AND deleted_at IS NULL;",
  [articleId]
);
if (articleResult.rows.length === 0) {
  throw { status: 404, msg: "Not Found" };
}`,
  },
  {
    id: 'notify',
    name: 'Notifications',
    file: 'utils/mentions.js',
    url: `${REPO}utils/mentions.js`,
    job: 'Notifies the article author, the parent comment\'s author for a reply, and anyone else @mentioned who has an account.',
    code: `// Match mentions after whitespace or punctuation,
// but not inside emails or @@names.
const regex = /(^|[^A-Za-z0-9_@])@([A-Za-z0-9_-]{3,30})(?![A-Za-z0-9_-])/g;`,
  },
  {
    id: 'errors',
    name: 'Error handlers',
    file: 'errors/index.js',
    url: `${REPO}errors/index.js`,
    job: 'Anything passed to next(error) lands here. Known errors keep their status; PostgreSQL error codes become 400, 404 or 409; anything else is a 500.',
    code: `function handleCustomErrors(error, req, res, next) {
  if (!error.status) return next(error);
  const msg = error.msg || (error.status === 400 ? "Bad Request" : "Request failed");
  res.status(error.status).send({ msg });
}
// then handlePsqlErrors → handleServerErrors (500)`,
  },
]

const STEP_IDS = STEPS.map((step) => step.id)

export const SCENARIOS = [
  {
    id: 'valid',
    label: 'Valid comment',
    request: {
      path: '/api/articles/1/comments',
      headers: ['Authorization: Bearer <token for rogersop>'],
      body: '{ "username": "butter_bridge", "body": "Authenticated comment" }',
    },
    stopsAt: null,
    response: {
      status: '201 Created',
      body: '{ "Comment": { "article_id": 1, "author": "rogersop", "body": "Authenticated comment", … } }',
    },
    explanation: 'The request claims to be butter_bridge, but the comment is saved as rogersop. Identity comes from the signed token, so a client cannot post as somebody else.',
    tests: [
      { name: 'authenticated users can post comments and the token decides authorship', file: '__tests__/app.test.js' },
      { name: 'commenting and replying create notifications for the relevant user', file: '__tests__/app.test.js' },
      { name: 'comment mentions create mention notifications for existing users', file: '__tests__/app.test.js' },
    ],
  },
  {
    id: 'no-token',
    label: 'No token',
    request: {
      path: '/api/articles/1/comments',
      headers: [],
      body: '{ "body": "Guest comment" }',
    },
    stopsAt: 'auth',
    response: { status: '401 Unauthorized', body: '{ "msg": "Authentication required" }' },
    explanation: 'Guests can read comments but not write them. The request never reaches the controller, so no database query runs.',
    tests: [{ name: 'guest users cannot post comments', file: '__tests__/app.test.js' }],
  },
  {
    id: 'tampered',
    label: 'Edited token',
    request: {
      path: '/api/articles/1/comments',
      headers: ['Authorization: Bearer <token with sub changed to another_user>'],
      body: '{ "body": "Test" }',
    },
    stopsAt: 'auth',
    response: { status: '401 Unauthorized', body: '{ "msg": "Invalid or expired token" }' },
    explanation: 'Changing the username inside a token breaks its HS256 signature, so verification throws and the request is refused.',
    tests: [{ name: 'rejects modified tokens', file: '__tests__/auth.test.js' }],
  },
  {
    id: 'blank',
    label: 'Blank comment',
    request: {
      path: '/api/articles/1/comments',
      headers: ['Authorization: Bearer <token for rogersop>'],
      body: '{ "body": "   " }',
    },
    stopsAt: 'controller',
    response: { status: '400 Bad Request', body: '{ "msg": "Bad Request" }' },
    explanation: 'Whitespace is trimmed before checking, so a comment made of spaces is rejected before the model is called.',
    tests: [{ name: 'posting a comment validates the body', file: '__tests__/app.test.js' }],
  },
  {
    id: 'bad-id',
    label: 'Malformed ID',
    request: {
      path: '/api/articles/not-an-id/comments',
      headers: ['Authorization: Bearer <token for rogersop>'],
      body: '{ "body": "Test" }',
    },
    stopsAt: 'model',
    response: { status: '400 Bad Request', body: '{ "msg": "Bad Request" }' },
    explanation: 'The model refuses anything that is not a positive whole number before building a query, so bad input never reaches PostgreSQL.',
    tests: [{ name: 'posting a comment validates the article id', file: '__tests__/app.test.js' }],
  },
  {
    id: 'deleted',
    label: 'Deleted article',
    request: {
      path: '/api/articles/<deleted article>/comments',
      headers: ['Authorization: Bearer <token>'],
      body: '{ "body": "Test" }',
    },
    stopsAt: 'model',
    response: { status: '404 Not Found', body: '{ "msg": "Not Found" }' },
    explanation: 'A soft-deleted article still exists in the database for moderation history, but the query only matches published, non-deleted articles, so it behaves as if it is gone.',
    tests: [{ name: 'soft-deleted articles reject new comments', file: '__tests__/app.test.js' }],
  },
  {
    id: 'flood',
    label: 'Too many writes',
    request: {
      path: '/api/articles/3/comments',
      headers: ['Authorization: Bearer <token>'],
      body: '{ "body": "Write number 201 in 15 minutes" }',
    },
    stopsAt: 'rate',
    response: {
      status: '429 Too Many Requests',
      body: '{ "msg": "Too many write requests. Please try again later." }',
      extraHeader: 'Retry-After: <seconds until the window resets>',
    },
    explanation: 'The limiter replies directly instead of calling next(error), so the error handlers are never involved. Switching to a different article ID does not reset the quota.',
    tests: [
      { name: 'shares a write quota across different resource IDs', file: '__tests__/rateLimit.test.js' },
      { name: 'allows requests below the limit and blocks requests above it', file: '__tests__/rateLimit.test.js' },
    ],
  },
]

// Works out what happened at each step for a scenario:
// 'pass' — the step ran and handed on, 'stop' — the step ended the request,
// 'handled' — the error handlers produced the response, 'skip' — never reached.
export function stepStates(scenario) {
  const stopIndex = scenario.stopsAt ? STEP_IDS.indexOf(scenario.stopsAt) : -1
  // The rate limiter answers by itself; every other failure goes through next(error).
  const usesErrorHandlers = scenario.stopsAt !== null && scenario.stopsAt !== 'rate'

  return Object.fromEntries(STEPS.map((step, index) => {
    if (step.id === 'errors') return [step.id, usesErrorHandlers ? 'handled' : 'skip']
    if (stopIndex === -1) return [step.id, 'pass']
    if (index < stopIndex) return [step.id, 'pass']
    if (index === stopIndex) return [step.id, 'stop']
    return [step.id, 'skip']
  }))
}

export const SOURCE_TESTS_URL = 'https://github.com/AOYousufi/NC-News-BE/tree/main/__tests__'
