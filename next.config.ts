import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// On GitHub Pages a project repo is served from /<repo> (e.g. /me).
// Set BASE_PATH=/me when building for GitHub Pages; locally it is empty.
const basePath = process.env.BASE_PATH ?? "";

export default function config(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // The admin panel and its API live in *.dev.tsx / *.dev.ts files.
    // They are only routed by `next dev`, so the static export never contains them.
    pageExtensions: isDev ? ["dev.tsx", "dev.ts", "tsx", "ts"] : ["tsx", "ts"],
    output: isDev ? undefined : "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
    env: { NEXT_PUBLIC_BASE_PATH: basePath },
  };
}
