// Environment variables with validation
// In production, these would come from .env files

export const env = {
    // App
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "Roflow",
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

    // Feature Flags
    NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true",

    // Limits
    MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || "50", 10),
    MAX_FILES_COUNT: parseInt(process.env.MAX_FILES_COUNT || "100", 10),

    // Analytics (optional)
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID || "",
} as const;

// Validation function
export function validateEnv() {
    const required: (keyof typeof env)[] = [];

    for (const key of required) {
        if (!env[key]) {
            throw new Error(`Missing required environment variable: ${key}`);
        }
    }
}
