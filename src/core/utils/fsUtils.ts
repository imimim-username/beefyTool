/**
 * Filesystem utility functions.
 * 
 * Provides safe filesystem operations:
 * - Directory creation
 * - File writing
 * - Path sanitization
 * - Directory traversal prevention
 */

import { mkdir, writeFile as fsWriteFile } from "node:fs/promises";
import { resolve, normalize, join, basename } from "node:path";
import { FileSystemError } from "./errors.js";

/**
 * Creates a directory safely.
 * 
 * @param dirPath - Directory path to create
 * @param allowOverwrite - Whether to allow creating if directory exists (default: true, uses recursive)
 * @throws FileSystemError if directory creation fails
 */
export async function createDirectory(
  dirPath: string,
  allowOverwrite: boolean = true
): Promise<void> {
  try {
    await mkdir(dirPath, { recursive: allowOverwrite });
  } catch (error: any) {
    if (error.code === "EEXIST" && !allowOverwrite) {
      throw new FileSystemError(
        `Directory already exists: ${dirPath}`,
        dirPath
      );
    }
    throw new FileSystemError(
      `Failed to create directory ${dirPath}: ${error.message}`,
      dirPath
    );
  }
}

/**
 * Writes a file safely. Creates parent directories as needed.
 * 
 * @param filePath - File path to write
 * @param content - File content
 * @throws FileSystemError if file writing fails
 */
export async function writeFile(
  filePath: string,
  content: string
): Promise<void> {
  try {
    // Ensure parent directory exists
    const parent = resolve(filePath, "..");
    await mkdir(parent, { recursive: true });
    await fsWriteFile(filePath, content, "utf-8");
  } catch (error: any) {
    throw new FileSystemError(
      `Failed to write file ${filePath}: ${error.message}`,
      filePath
    );
  }
}

/**
 * Sanitizes a file path to prevent directory traversal attacks.
 * Resolves relative components and ensures the result stays within a base path.
 * 
 * @param unsafePath - Path to sanitize (should be relative)
 * @param basePath - Base path to resolve against (prevents traversal outside)
 * @returns Sanitized absolute path
 * @throws FileSystemError if path escapes the base directory
 */
export function sanitizePath(unsafePath: string, basePath?: string): string {
  // Normalize to remove .., ., double slashes, etc.
  const normalized = normalize(unsafePath);
  
  // Remove leading slashes to make it relative
  const relative = normalized.replace(/^[/\\]+/, "");
  
  if (!basePath) {
    return relative;
  }
  
  const base = resolve(basePath);
  const full = resolve(base, relative);
  
  // Ensure the resolved path stays within the base directory
  if (!full.startsWith(base + "/") && full !== base) {
    throw new FileSystemError(
      `Path traversal detected: ${unsafePath} escapes ${basePath}`,
      unsafePath
    );
  }
  
  return full;
}

/**
 * Validates that a strategy name is safe for use in file paths.
 * 
 * @param name - Strategy name to validate
 * @returns Normalized, safe name for filesystem use (PascalCase, alphanumeric + underscore)
 * @throws FileSystemError if name is invalid or empty
 */
export function validateStrategyName(name: string): string {
  if (!name || name.trim().length === 0) {
    throw new FileSystemError("Strategy name cannot be empty", name);
  }
  
  // Check for path traversal attempts
  if (name.includes("..") || name.includes("/") || name.includes("\\")) {
    throw new FileSystemError(
      `Strategy name contains invalid characters: ${name}`,
      name
    );
  }
  
  // Normalize: capitalize words, remove special chars except underscores
  const normalized = name
    .trim()
    .split(/[\s_-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")
    .replace(/[^a-zA-Z0-9_]/g, "");
  
  if (normalized.length === 0) {
    throw new FileSystemError(
      `Strategy name produces empty normalized form: ${name}`,
      name
    );
  }
  
  return normalized;
}
