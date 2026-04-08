import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { WorkoutDatePicker } from "./WorkoutDatePicker"
import { getWorkoutsForDate } from "@/data/workouts"

type SearchParams = Promise<{ date?: string }>

export default async function DashboardPage(props: { searchParams: SearchParams }) {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const searchParams = await props.searchParams
  const date = searchParams.date ? new Date(`${searchParams.date}T00:00:00`) : new Date()

  const workouts = await getWorkoutsForDate(userId, date)

  return (
    <div className="container mx-auto max-w-2xl py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="mb-8">
        <WorkoutDatePicker date={date} />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground mb-3">
          Workouts on {format(date, "do MMM yyyy")}
        </h2>

        {workouts.length === 0 ? (
          <p className="text-muted-foreground text-sm">No workouts logged for this date.</p>
        ) : (
          workouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{workout.name ?? "Untitled Workout"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {workout.exercises.length > 0
                    ? workout.exercises.join(" · ")
                    : "No exercises logged"}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
