import { Icons } from "../icons"
import { Switch } from "../ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogIn, Moon, Sun, User } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { usePathname } from "next/navigation"

function ProfileDropdown() {
    const { data, status } = useSession()
    const { setTheme, resolvedTheme } = useTheme()
    const pathname = usePathname()
    const isGuest = status === "unauthenticated"
    const isDark = resolvedTheme === "dark"
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={data?.user?.image ?? ""} alt={data?.user?.username ?? "avatar"} />
                        <AvatarFallback className="uppercase">
                            {data?.user?.username?.[0] || (isGuest ? <User className="h-5 w-5" /> : "JP")}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount style={{ marginTop: "4px" }}>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{isGuest ? "Guest" : data?.user?.username}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {isGuest ? "Sign in to save your progress" : data?.user?.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                {/* <DropdownMenuSeparator /> */}
                <div className="flex items-center justify-end gap-1 py-2">
                    <Switch checked={isDark} onCheckedChange={() => setTheme(isDark ? "light" : "dark")} />
                    {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </div>
                <DropdownMenuSeparator />
                {isGuest ? (
                    <DropdownMenuItem asChild>
                        <Link
                            href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
                            className="flex items-center gap-2 w-full px-2 cursor-pointer"
                        >
                            <LogIn />
                            <span>Sign in</span>
                        </Link>
                    </DropdownMenuItem>
                ) : (
                    <>
                        <DropdownMenuItem asChild>
                            <Link
                                href={"/dashboard/profile"}
                                className="flex items-center gap-2 w-full px-2 cursor-pointer"
                            >
                                <User />
                                <span>Profile</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={() => signOut()}
                            className="flex items-center gap-2 w-full px-2 cursor-pointer"
                        >
                            <Icons.logout />
                            <span>Logout</span>
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default ProfileDropdown
