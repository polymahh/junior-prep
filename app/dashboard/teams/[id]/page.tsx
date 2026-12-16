import TeamPreview from "@/components/teams/TeamPreview"
import React from "react"

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params

    return <TeamPreview teamId={id} />
}

export default page
