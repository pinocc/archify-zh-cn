/**
 * 同步上游 tt-a1i/archify 中 archify/ 与 archify-pr/ 的增量变更、静态资产与锁文件。
 *
 * 用法：
 *   node scripts/sync-upstream.mjs [status] [--from-dir <path>] [--skip-fetch] [--export-pending]
 *   node scripts/sync-upstream.mjs --apply-static [--from-dir <path>] [--skip-fetch]
 *   node scripts/sync-upstream.mjs --update-lock [--from-dir <path>] [--skip-fetch] [--upstream-commit <sha>]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const LOCK_PATH = path.join(REPO_ROOT, "upstream-lock.json");
const SYNC_WORK_DIR = path.join(REPO_ROOT, ".sync-work");
const DEFAULT_UPSTREAM_CLONE = path.join(SYNC_WORK_DIR, "upstream");
const PENDING_DIR = path.join(SYNC_WORK_DIR, "pending");

const UPSTREAM_REPO = "tt-a1i/archify";
const UPSTREAM_URL = "https://github.com/tt-a1i/archify.git";
const UPSTREAM_BRANCH = "main";
const UPSTREAM_DIRS = ["archify", "archify-pr"];
const ROOT_STATIC_FILES = ["LICENSE", "LICENSE-MIT", "NOTICE", "THIRD_PARTY_NOTICES.md"];
const SPARSE_PATTERNS = [
  "/archify/",
  "/archify-pr/",
  "/LICENSE",
  "/LICENSE-MIT",
  "/NOTICE",
  "/THIRD_PARTY_NOTICES.md",
  "/README_ZH.md",
];

const TRANSLATABLE_EXACT = new Set([
  "skills/archify/SKILL.md",
  "skills/archify/modules/code-analysis/docs/USAGE.md",
  "skills/archify-pr/SKILL.md",
]);

const TRANSLATABLE_PREFIXES = [
  "skills/archify/references/",
  "skills/archify-pr/references/",
];

function parseArgs(argv) {
  const options = {
    action: "status",
    fromDir: null,
    skipFetch: false,
    exportPending: false,
    applyStatic: false,
    updateLock: false,
    upstreamCommit: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "status") {
      options.action = "status";
    } else if (arg === "--from-dir") {
      options.fromDir = argv[i + 1];
      if (!options.fromDir) {
        throw new Error("--from-dir 需要提供目录路径");
      }
      i += 1;
    } else if (arg === "--skip-fetch") {
      options.skipFetch = true;
    } else if (arg === "--export-pending") {
      options.exportPending = true;
    } else if (arg === "--apply-static") {
      options.applyStatic = true;
    } else if (arg === "--update-lock") {
      options.updateLock = true;
    } else if (arg === "--upstream-commit") {
      options.upstreamCommit = argv[i + 1];
      if (!options.upstreamCommit) {
        throw new Error("--upstream-commit 需要提供 40 位 SHA");
      }
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        [
          "用法: node scripts/sync-upstream.mjs [status] [选项]",
          "选项:",
          "  --from-dir <path>        使用本地已有的上游仓库根目录（跳过 git clone/fetch）",
          "  --skip-fetch             复用 .sync-work/upstream，不联网拉取",
          "  --export-pending         将新增/变更的可翻译 Markdown 原文导出到 .sync-work/pending/",
          "  --apply-static           字节级同步代码、静态资产、许可文件与非核心文档",
          "  --update-lock            写回最新 upstream-lock.json",
          "  --upstream-commit <sha>  手动指定写入锁文件的上游 commit SHA",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`未知参数: ${arg}`);
    }
  }

  return options;
}

function toPosix(relPath) {
  return relPath.split(path.sep).join("/");
}

function isTranslatable(localRelPath) {
  if (!localRelPath.endsWith(".md")) return false;
  if (TRANSLATABLE_EXACT.has(localRelPath)) return true;
  return TRANSLATABLE_PREFIXES.some((prefix) => localRelPath.startsWith(prefix));
}

function sha256OfFile(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function hasDisableModelInvocation(content) {
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return false;
  return /^disable-model-invocation:\s*true\s*$/m.test(fmMatch[1]);
}

function ensureUpstreamDir(options) {
  if (options.fromDir) {
    const resolved = path.resolve(REPO_ROOT, options.fromDir);
    if (!fs.existsSync(resolved)) {
      throw new Error(`指定的 --from-dir 不存在: ${resolved}`);
    }
    return resolved;
  }

  const cloneExists = fs.existsSync(path.join(DEFAULT_UPSTREAM_CLONE, ".git"));
  if (!cloneExists) {
    fs.mkdirSync(SYNC_WORK_DIR, { recursive: true });
    execFileSync(
      "git",
      [
        "clone",
        "--depth",
        "1",
        "--filter=blob:none",
        "--sparse",
        "--branch",
        UPSTREAM_BRANCH,
        UPSTREAM_URL,
        DEFAULT_UPSTREAM_CLONE,
      ],
      { stdio: "inherit" },
    );
    execFileSync(
      "git",
      ["-C", DEFAULT_UPSTREAM_CLONE, "sparse-checkout", "set", "--no-cone", ...SPARSE_PATTERNS],
      { stdio: "inherit" },
    );
  } else if (!options.skipFetch) {
    execFileSync(
      "git",
      ["-C", DEFAULT_UPSTREAM_CLONE, "fetch", "--depth", "1", "origin", UPSTREAM_BRANCH],
      { stdio: "inherit" },
    );
    execFileSync(
      "git",
      ["-C", DEFAULT_UPSTREAM_CLONE, "reset", "--hard", `origin/${UPSTREAM_BRANCH}`],
      { stdio: "inherit" },
    );
  }

  return DEFAULT_UPSTREAM_CLONE;
}

function collectUpstreamFiles(upstreamDir) {
  const entries = {};

  function recordFile(upstreamRelPath, localRelPath, absPath) {
    const translatable = isTranslatable(localRelPath);
    const entry = {
      sha256: sha256OfFile(absPath),
      translatable,
    };
    if (localRelPath !== upstreamRelPath) {
      entry.upstreamPath = upstreamRelPath;
    }
    if (/^skills\/[^/]+\/SKILL\.md$/.test(localRelPath)) {
      const text = fs.readFileSync(absPath, "utf8");
      entry.disableModelInvocation = hasDisableModelInvocation(text);
    }
    entries[localRelPath] = entry;
  }

  function walkDir(upstreamPrefix, localPrefix) {
    const baseDir = path.join(upstreamDir, upstreamPrefix);
    if (!fs.existsSync(baseDir)) {
      throw new Error(`上游缺少必需目录: ${baseDir}`);
    }

    function walk(currentDir) {
      const items = fs.readdirSync(currentDir, { withFileTypes: true });
      items.sort((a, b) => a.name.localeCompare(b.name));

      for (const item of items) {
        if (item.name === ".DS_Store") continue;
        const absPath = path.join(currentDir, item.name);
        if (item.isDirectory()) {
          walk(absPath);
        } else if (item.isFile()) {
          const relInside = toPosix(path.relative(baseDir, absPath));
          recordFile(`${upstreamPrefix}/${relInside}`, `${localPrefix}/${relInside}`, absPath);
        }
      }
    }

    walk(baseDir);
  }

  // 1. 扫描根许可与声明文件
  for (const fileName of ROOT_STATIC_FILES) {
    const absPath = path.join(upstreamDir, fileName);
    if (fs.existsSync(absPath)) {
      recordFile(fileName, fileName, absPath);
    }
  }

  // 2. 扫描两个正式用户技能并映射至 skills/
  for (const dirName of UPSTREAM_DIRS) {
    walkDir(dirName, `skills/${dirName}`);
  }

  const sorted = {};
  for (const key of Object.keys(entries).sort()) {
    sorted[key] = entries[key];
  }
  return sorted;
}

function readLockFile() {
  if (!fs.existsSync(LOCK_PATH)) return null;
  return JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
}

function resolveUpstreamCommit(options) {
  if (options.upstreamCommit) return options.upstreamCommit;

  let latest = null;
  for (const subdir of UPSTREAM_DIRS) {
    try {
      const raw = execFileSync(
        "gh",
        [
          "api",
          `repos/${UPSTREAM_REPO}/commits?path=${subdir}&per_page=1`,
          "--jq",
          ".[0] | {sha: .sha, date: .commit.committer.date}",
        ],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).trim();
      const parsed = JSON.parse(raw);
      if (parsed && /^[0-9a-f]{40}$/.test(parsed.sha)) {
        if (!latest || parsed.date > latest.date) {
          latest = parsed;
        }
      }
    } catch {
      // 离线或未安装 gh 时忽略，最后回退本地 HEAD
    }
  }

  if (latest) return latest.sha;

  const cloneGitDir = path.join(DEFAULT_UPSTREAM_CLONE, ".git");
  if (fs.existsSync(cloneGitDir)) {
    return execFileSync("git", ["-C", DEFAULT_UPSTREAM_CLONE, "rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim();
  }

  return "unknown";
}

function computeDiff(lock, currentFiles) {
  const prevFiles = lock?.files ?? {};
  const diff = {
    translatable: { added: [], modified: [], deleted: [] },
    static: { added: [], modified: [], deleted: [] },
  };

  for (const [relPath, entry] of Object.entries(currentFiles)) {
    const prev = prevFiles[relPath];
    const bucket = entry.translatable ? "translatable" : "static";
    if (!prev) {
      diff[bucket].added.push(relPath);
    } else if (prev.sha256 !== entry.sha256) {
      diff[bucket].modified.push(relPath);
    }
  }

  for (const [relPath, prev] of Object.entries(prevFiles)) {
    if (!(relPath in currentFiles)) {
      const bucket = prev.translatable ? "translatable" : "static";
      diff[bucket].deleted.push(relPath);
    }
  }

  return diff;
}

function printDiff(diff, lockVersion, currentVersion) {
  const totalChanges =
    diff.translatable.added.length +
    diff.translatable.modified.length +
    diff.translatable.deleted.length +
    diff.static.added.length +
    diff.static.modified.length +
    diff.static.deleted.length;

  console.log("=== 上游变更摘要 ===");
  if (lockVersion && lockVersion !== currentVersion) {
    console.log(`版本变更: ${lockVersion} -> ${currentVersion}`);
  } else {
    console.log(`上游版本: ${currentVersion}`);
  }

  for (const [label, key] of [
    ["核心可翻译 Markdown", "translatable"],
    ["代码、静态资产、许可与内部文档", "static"],
  ]) {
    const group = diff[key];
    console.log(
      `- ${label}: 新增 ${group.added.length} / 修改 ${group.modified.length} / 删除 ${group.deleted.length}`,
    );
    const previewLimit = key === "static" && group.added.length > 40 ? 20 : 100;
    for (const f of group.added.slice(0, previewLimit)) console.log(`  + ${f}`);
    if (group.added.length > previewLimit) {
      console.log(`  ... 其余 ${group.added.length - previewLimit} 个新增文件已省略`);
    }
    for (const f of group.modified) console.log(`  ~ ${f}`);
    for (const f of group.deleted) console.log(`  - ${f}`);
  }

  if (totalChanges === 0) {
    console.log("当前仓库与 upstream-lock.json 完全一致。");
  }
}

function exportPending(upstreamDir, currentFiles, diff) {
  if (fs.existsSync(PENDING_DIR)) {
    fs.rmSync(PENDING_DIR, { recursive: true, force: true });
  }
  const pendingFiles = [...diff.translatable.added, ...diff.translatable.modified];
  for (const localRelPath of pendingFiles) {
    const upstreamRelPath = currentFiles[localRelPath]?.upstreamPath ?? localRelPath;
    const src = path.join(upstreamDir, upstreamRelPath);
    const dst = path.join(PENDING_DIR, localRelPath);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  console.log(`已导出 ${pendingFiles.length} 个待翻译文件到 .sync-work/pending/`);
}

function applyStatic(upstreamDir, currentFiles, diff) {
  let copied = 0;
  for (const [localRelPath, entry] of Object.entries(currentFiles)) {
    if (entry.translatable) continue;
    const upstreamRelPath = entry.upstreamPath ?? localRelPath;
    const src = path.join(upstreamDir, upstreamRelPath);
    const dst = path.join(REPO_ROOT, localRelPath);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const srcStat = fs.statSync(src);
    fs.copyFileSync(src, dst);
    fs.chmodSync(dst, srcStat.mode & 0o777);
    copied += 1;
  }

  let removed = 0;
  for (const localRelPath of diff.static.deleted) {
    const dst = path.join(REPO_ROOT, localRelPath);
    if (fs.existsSync(dst)) {
      fs.unlinkSync(dst);
      removed += 1;
    }
  }

  console.log(`静态资产同步完成：拷贝 ${copied} 个文件，删除 ${removed} 个过期文件。`);
}

function updateLock(currentFiles, currentVersion, options) {
  const upstreamCommit = resolveUpstreamCommit(options);
  const lockPayload = {
    upstreamRepo: UPSTREAM_REPO,
    upstreamBranch: UPSTREAM_BRANCH,
    upstreamPaths: UPSTREAM_DIRS,
    upstreamCommit,
    upstreamVersion: currentVersion,
    syncedAt: new Date().toISOString(),
    translatableExact: [...TRANSLATABLE_EXACT].sort(),
    translatablePrefixes: [...TRANSLATABLE_PREFIXES].sort(),
    files: currentFiles,
  };
  fs.writeFileSync(LOCK_PATH, `${JSON.stringify(lockPayload, null, 2)}\n`, "utf8");
  console.log(
    `已更新 upstream-lock.json（commit=${upstreamCommit.slice(0, 12)}, version=${currentVersion}, files=${Object.keys(currentFiles).length}）。`,
  );
}

function main() {
  // 1. 解析参数并准备上游目录
  const options = parseArgs(process.argv.slice(2));
  const upstreamDir = ensureUpstreamDir(options);
  const releaseMeta = JSON.parse(
    fs.readFileSync(path.join(upstreamDir, "archify/skill-release.json"), "utf8"),
  );
  const currentVersion = releaseMeta.version;

  // 2. 扫描上游受管文件并计算相对 lock 的差异
  const currentFiles = collectUpstreamFiles(upstreamDir);
  const lock = readLockFile();
  const diff = computeDiff(lock, currentFiles);

  // 3. 输出状态并按选项执行同步动作
  printDiff(diff, lock?.upstreamVersion, currentVersion);

  if (options.applyStatic) {
    applyStatic(upstreamDir, currentFiles, diff);
  }
  if (options.exportPending) {
    exportPending(upstreamDir, currentFiles, diff);
  }
  if (options.updateLock) {
    updateLock(currentFiles, currentVersion, options);
  }
}

main();
