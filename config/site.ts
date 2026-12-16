export type SiteConfig = typeof siteConfig

export const siteConfig = {
    name: "Junior-Prep",
    description:
        "An open-source project for junior web developers to practice interview questions, record your progress and find teams to collaborate with",
    url: "https://junior-prep.com",
    sidebarNav: [
        {
            title: "dashboard",
            href: "/dashboard",
        },
        {
            title: "teams",
            href: "/dashboard/teams",
        },
        {
            title: "custom cards",
            href: "/dashboard/custom",
            icon: "custom",
        },
    ],
    links: {
        discord: "https://discord.gg/uYHYYMvrAd",
        github: "https://github.com/polymahh/junior-prep",
        login: "/login",
        register: "/register",
        dashboard: "/dashboard",
    },

    // `language` matches the deck name in the database
    languageNav: [
        {
            icon: "javascript",
            title: "javascript",
            language: "javascript",
            href: "/dashboard/javascript",
            description: "Closures, async, the event loop and the questions every interview opens with.",
        },
        {
            icon: "react",
            title: "react",
            language: "react",
            href: "/dashboard/react",
            description: "Hooks, rendering, state and the patterns teams expect you to know.",
        },
        {
            icon: "html_css",
            title: "html/css",
            language: "html_css",
            href: "/dashboard/html_css",
            description: "Semantics, the box model, layout and accessibility basics.",
        },
        {
            icon: "ui_ux",
            title: "ui/ux",
            language: "ui_ux",
            href: "/dashboard/ui_ux",
            description: "Design principles and how to talk about user experience.",
        },
        {
            icon: "nodejs",
            title: "nodejs",
            language: "nodejs",
            href: "/dashboard/nodejs",
            description: "Modules, streams, the runtime and building APIs on the server.",
        },
    ],
}
