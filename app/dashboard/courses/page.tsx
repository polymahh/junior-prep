import { redirect } from "next/navigation"

// Courses was replaced by custom cards; keep old links working.
export default function CoursesPage() {
    redirect("/dashboard/custom")
}
