## Testing

```bash
# list goals (200 expected): GET /api/goals
curl -i http://localhost:4000/api/goals

# get one goal (200 expected): GET /api/goals/:id
curl -i http://localhost:4000/api/goals/<GOAL_ID>

# create a goal (201 expected): POST /api/goals
curl -i -X POST http://localhost:4000/api/goals \
  -H "Content-Type: application/json" \
  -d '{"title":"Fall Reading","year":2026,"goalType":"books","goalAmount":5,"startDate":"2026-10-20","endDate":"2026-12-25"}'

# update a goal (200 expected): PUT /api/goals/:id
curl -i -X PUT http://localhost:4000/api/goals/<GOAL_ID> \
  -H "Content-Type: application/json" \
  -d '{"goalAmount":20}'

# delete a goal (204 expected): DELETE /api/goals/:id
curl -i -X DELETE http://localhost:4000/api/goals/<GOAL_ID>

# fails validation (400 expected): POST /api/goals
curl -i -X POST http://localhost:4000/api/goals \
  -H "Content-Type: application/json" \
  -d '{"title":"","goalType":"movies"}'

# goal doesn't exist (404 expected): GET /api/goals/does-not-exist
curl -i http://localhost:4000/api/goals/does-not-exist

# search books (200 expected, run twice to see the cache hit in the server terminal): GET /api/books/search?q=the+hobbit
curl -i "http://localhost:4000/api/books/search?q=the+hobbit"
```

```bash
# all entries (200 expected): GET /api/entries
curl -i http://localhost:4000/api/entries

# one goal's entries (200 expected): GET /api/entries?goal=<GOAL_ID>
curl -i "http://localhost:4000/api/entries?goal=<GOAL_ID>"

# goal id with no entries (200 expected, with empty list): GET /api/entries?goal=nothing
curl -i "http://localhost:4000/api/entries?goal=nothing"

# get one entry (200 expected): GET /api/entries/:id
curl -i http://localhost:4000/api/entries/<ENTRY_ID>

# filter by status (200 expected): GET /api/entries?status=finished
curl -i "http://localhost:4000/api/entries?status=finished"

# create an entry (201 expected): POST /api/entries
curl -i -X POST http://localhost:4000/api/entries \
  -H "Content-Type: application/json" \
  -d '{"goal":"<GOAL_ID>","title":"Yes","author":"Mary Sue","pages":474}'

# update an entry (200 expected): PUT /api/entries/:id
curl -i -X PUT http://localhost:4000/api/entries/<ENTRY_ID> \
  -H "Content-Type: application/json" \
  -d '{"status":"in-progress","pagesRead":50}'

# delete an entry (204 expected): DELETE /api/entries/:id
curl -i -X DELETE http://localhost:4000/api/entries/<ENTRY_ID>

# invalid body fails validation (400 expected): POST /api/entries (with a bad body)
curl -i -X POST http://localhost:4000/api/entries \
  -H "Content-Type: application/json" \
  -d '{"goal":"abc","title":"","author":"Gary Stu","pages":-5,"status":"done","rating":9}'

# pagesRead more than pages (400 expected): PUT /api/entries/:id
curl -i -X PUT http://localhost:4000/api/entries/<ENTRY_ID> \
  -H "Content-Type: application/json" \
  -d '{"pagesRead":9999}'

# entry that doesn't exist (404 expected): GET /api/entries/does-not-exist
curl -i http://localhost:4000/api/entries/does-not-exist

# goal that doesn't exist (404 expected): POST /api/entries (with a fake goal)
curl -i -X POST http://localhost:4000/api/entries \
  -H "Content-Type: application/json" \
  -d '{"goal":"real-goal","title":"Yes","author":"Mary Sue","pages":474}'
```

## M5 authentication and security tests

All goal and entry endpoints require an authenticated session.

### Authentication endpoints

| Method | Endpoint | Expected response |
|---|---|---|
| POST | `/api/auth/register` | `201 Created` |
| POST | `/api/auth/login` | `200 OK` |
| POST | `/api/auth/logout` | `200 OK` |
| GET | `/api/auth/me` | `200 OK` when authenticated |

Registration and login accept JSON containing `email` and `password`.
Passwords must be between 8 and 128 characters and are hashed using bcryptjs.

### Sessions

The API uses express-session with connect-mongo to store sessions in MongoDB.
The session cookie is named `pageturner.sid` and uses HttpOnly and SameSite=Lax.
In production, the Secure cookie option is enabled.

### Authorization

- Every goal belongs to a registered user through `Goal.user`.
- Entries belong to goals through `Entry.goal`.
- Goal and entry routes require authentication.
- Users can only access their own resources.
- Unauthenticated requests return `401 Unauthorized`.
- Access to another user's resources returns `403 Forbidden`.

### Security implementation

- Passwords are hashed using bcryptjs with 12 salt rounds.
- Sessions are stored in MongoDB using connect-mongo.
- Helmet supplies HTTP security headers.
- Registration and login are limited to 10 attempts per 15 minutes.
- Request bodies are limited to 100 KB.

Do not commit `.env` files, database credentials, session secrets, or cookie jars.
