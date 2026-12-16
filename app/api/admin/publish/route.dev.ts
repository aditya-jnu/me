import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextResponse } from "next/server";

const exec = promisify(execFile);
const PATHS = ["content", "public/uploads"];

async function git(...args: string[]) {
  const { stdout } = await exec("git", args, { cwd: process.cwd() });
  return stdout.trim();
}

function errorMessage(err: unknown) {
  if (err && typeof err === "object" && "stderr" in err && err.stderr) return String(err.stderr).trim();
  return err instanceof Error ? err.message : String(err);
}

async function status() {
  const changed = (await git("status", "--porcelain", "--", ...PATHS)).split("\n").filter(Boolean);
  const remote = (await git("remote")).split("\n").filter(Boolean);
  let ahead = 0;
  try {
    ahead = Number(await git("rev-list", "--count", "@{upstream}..HEAD"));
  } catch {
    // no upstream yet
  }
  return { changed, hasRemote: remote.length > 0, ahead };
}

/** What would be published: changed content files and unpushed commits. */
export async function GET() {
  try {
    return NextResponse.json(await status());
  } catch (err) {
    return NextResponse.json({ error: errorMessage(err) }, { status: 500 });
  }
}

/** Commit content changes and push. GitHub Actions then rebuilds the site. */
export async function POST() {
  try {
    const before = await status();
    const log: string[] = [];

    if (before.changed.length > 0) {
      await git("add", "--", ...PATHS);
      await git("commit", "-m", "content: update from admin", "--", ...PATHS);
      log.push(`committed ${before.changed.length} file(s)`);
    }

    if (!before.hasRemote) {
      log.push("no git remote configured, so nothing was pushed");
      return NextResponse.json({ ok: true, log });
    }

    await git("push", "-u", "origin", "HEAD");
    log.push("pushed to origin");
    return NextResponse.json({ ok: true, log });
  } catch (err) {
    return NextResponse.json({ error: errorMessage(err) }, { status: 500 });
  }
}
