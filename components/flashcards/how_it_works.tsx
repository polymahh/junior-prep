import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Info } from "lucide-react"
import React from "react"

function HowItWorks() {
    return (
        <div className="shrink-0">
            <Popover>
                <PopoverTrigger>
                    <div className="flex gap-1 items-center text-muted-foreground text-xs cursor-pointer hover:text-foreground">
                        <span>How it works</span>
                        <Info className="h-4 w-4" />
                    </div>
                </PopoverTrigger>
                <PopoverContent>
                    <div className="flex flex-col gap-3 text-sm">
                        <p>Read the question, answer it in your head, then reveal the card.</p>
                        <p className="text-muted-foreground">Rate how well you remembered it:</p>
                        <ul className="flex flex-col gap-1.5 text-xs">
                            <li>
                                <span className="font-semibold text-again">1 · Again</span>: I couldn&apos;t recall
                            </li>
                            <li>
                                <span className="font-semibold text-hard dark:text-fuchsia-400">2 · Hard</span>: I
                                struggled to recall
                            </li>
                            <li>
                                <span className="font-semibold text-good">3 · Good</span>: I recalled with some effort
                            </li>
                            <li>
                                <span className="font-semibold text-easy">4 · Easy</span>: I recalled it easily
                            </li>
                        </ul>
                        <p className="text-xs text-muted-foreground">Cards you find hard come back sooner.</p>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}

export default HowItWorks
