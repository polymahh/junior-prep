import { defineCloudflareConfig } from "@opennextjs/cloudflare"

// No incremental cache: every page here is rendered per request.
export default defineCloudflareConfig({})
