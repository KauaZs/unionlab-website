/** Invite link to the Union Lab Discord server. */
export const DISCORD_INVITE_URL = "https://discord.com/invite/Es4eyuaM6x";

/** Union Lab channel: tutorials whose codes are published on /codes. */
export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@unionlab";

/** Only this account sees the "codigo de video" controls (the API enforces it too). */
export const VIDEO_CODES_MANAGER_ID = "573812452165156864";

/** Accounts that see the link to manage the seasons (the API enforces it too). */
export const SEASON_ADMINS = ["573812452165156864"];

/** Public address of the site, for links that leave it (sitemap, previews). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://unionlab.app").replace(/\/$/, "");
