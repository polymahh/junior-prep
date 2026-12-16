import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { flashcardsApi } from "@/lib/api/flashcardsApi"
import { useQuery } from "@tanstack/react-query"
import { AlarmClock } from "lucide-react"
import { useEffect, useState } from "react"

export const Timer = ({ isGuest = false }: { isGuest?: boolean }) => {
    const [time, setTime] = useState(0)
    const [today] = useState(new Date().toISOString().split("T")[0])

    const { data, isSuccess } = useQuery({
        // guests have no server-side time, the browser keeps it
        enabled: !isGuest,
        queryKey: ["javascript_flashcards", "timespent"],
        queryFn: async () => {
            const result = await flashcardsApi.getFlashcards("javascript")
            return result?.timeSpent
        },
    })

    useEffect(() => {
        // resume from whichever is further along today: this browser or the server
        const [storedDate, storedTime] = localStorage.getItem("timeSpent")?.split(",") ?? []
        const local = storedDate === today ? parseInt(storedTime) || 0 : 0
        const serverDate = data?.updatedAt?.split("T")[0]
        const server = isSuccess && serverDate === today ? parseInt(data?.time) || 0 : 0
        setTime(Math.max(local, server))
    }, [isSuccess])

    useEffect(() => {
        const interval = setInterval(() => {
            setTime(prev => {
                const newTime = prev + 1
                localStorage.setItem("timeSpent", today + "," + newTime.toString())
                return newTime
            })
        }, 1000)

        return () => clearInterval(interval)
    }, [])

    // Calculate hours, minutes, and seconds
    const hours = Math.floor(time / 3600)
    const minutes = Math.floor((time % 3600) / 60)
    const seconds = time % 60

    return (
        <>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div className="flex cursor-default items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                            <AlarmClock className="h-4 w-4" />
                            <span>
                                {hours < 10 ? "0" + hours : hours}:{minutes < 10 ? "0" + minutes : minutes}:
                                {seconds < 10 ? "0" + seconds : seconds}
                            </span>
                        </div>
                    </TooltipTrigger>

                    <TooltipContent>Time spent today!</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </>
    )
}
