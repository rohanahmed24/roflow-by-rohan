import { env } from "./env";

export interface ValidationResult {
    valid: boolean;
    errors: string[];
}

export function validateFiles(files: FileList): ValidationResult {
    const errors: string[] = [];
    const maxSizeBytes = env.MAX_FILE_SIZE_MB * 1024 * 1024;

    // Check file count
    if (files.length > env.MAX_FILES_COUNT) {
        errors.push(`Too many files. Maximum allowed: ${env.MAX_FILES_COUNT}`);
    }

    // Check if there's an HTML file
    let hasHtml = false;
    let totalSize = 0;

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        totalSize += file.size;

        if (file.name.endsWith(".html")) {
            hasHtml = true;
        }

        // Check for potentially dangerous files
        const dangerousExtensions = [".exe", ".bat", ".sh", ".ps1", ".php"];
        if (dangerousExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))) {
            errors.push(`Potentially dangerous file type: ${file.name}`);
        }
    }

    if (!hasHtml) {
        errors.push("No HTML file found. Please include at least one .html file.");
    }

    if (totalSize > maxSizeBytes) {
        errors.push(`Total file size exceeds ${env.MAX_FILE_SIZE_MB}MB limit.`);
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

export function sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
}
