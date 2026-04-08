# Data Fetching

## The Rule: Server Components Only

**ALL data fetching MUST be done exclusively via React Server Components.** This is non-negotiable.

Do NOT fetch data in:
- Route handlers (`app/api/*/route.ts`)
- Client components (`"use client"`)
- Anywhere else

Server Components are the only permitted place to fetch data. They run on the server, have direct access to the database layer, and never expose credentials or raw queries to the client.

```tsx
// CORRECT — fetch in a Server Component
export default async function WorkoutsPage() {
  const workouts = await getWorkoutsForUser(userId)
  return <WorkoutList workouts={workouts} />
}
```

```tsx
// WRONG — do not fetch in a Client Component
"use client"
export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState([])
  useEffect(() => {
    fetch("/api/workouts").then(...) // ❌ never do this
  }, [])
}
```

```ts
// WRONG — do not expose data via route handlers
// app/api/workouts/route.ts ❌ do not create these for data access
export async function GET() { ... }
```

---

## Database Queries: `src/data/` Directory

All database queries must live in helper functions inside the `src/data/` directory. Pages and components never query the database directly — they call these helpers.

### Rules for `src/data/` helpers

1. **Use Drizzle ORM exclusively.** Raw SQL (`db.execute(sql\`...\``) or query builders outside of Drizzle) is forbidden.
2. **Every helper must accept a `userId` parameter** and filter all queries by it. Never query a table without a `userId` constraint.
3. **Never return data belonging to another user.** The `userId` must come from the authenticated session, not from user-supplied input (e.g., route params, query strings, request bodies).

```ts
// src/data/workouts.ts — CORRECT
import { db } from "@/db"
import { workouts } from "@/db/schema"
import { eq } from "drizzle-orm"

export async function getWorkoutsForUser(userId: string) {
  return db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId))
}

export async function getWorkoutById(workoutId: string, userId: string) {
  const rows = await db
    .select()
    .from(workouts)
    .where(eq(workouts.id, workoutId))

  const workout = rows[0]

  // CRITICAL: verify ownership before returning
  if (!workout || workout.userId !== userId) {
    return null
  }

  return workout
}
```

### Getting `userId` in a Server Component

Always resolve the authenticated user's ID from the session inside the Server Component, then pass it into the data helper. Never trust a `userId` that arrives from the URL or request body.

```tsx
// app/workouts/page.tsx
import { auth } from "@/auth"
import { getWorkoutsForUser } from "@/data/workouts"

export default async function WorkoutsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const workouts = await getWorkoutsForUser(session.user.id)
  return <WorkoutList workouts={workouts} />
}
```

---

## Authorization Checklist

Before shipping any data helper, verify:

- [ ] The query filters by `userId` using Drizzle (`.where(eq(table.userId, userId))`)
- [ ] When fetching a single record by ID, ownership is verified after the query (compare `record.userId === userId`)
- [ ] `userId` is sourced from `auth()` / the server session — never from URL params or request payloads
- [ ] No raw SQL is used anywhere in the file
- [ ] The helper is in `src/data/` and is only called from Server Components
