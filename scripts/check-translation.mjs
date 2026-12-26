/**
 * 校验 archify-zh-cn 的锁文件完整性、静态/代码/许可字节一致性、frontmatter 不变量、
 * 代码围栏闭合、相对链接与 #anchor 目标、关键运行时标题/指令标记、中文覆盖率，
 * 以及 archify / archify-pr 真实 CLI 运行时健康检查。
 *
 * 用法：
 *   node scripts/check-translation.mjs [--strict]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const LOCK_PATH = path.join(REPO_ROOT, "upstream-lock.json");
const STRICT = process.argv.includes("--strict");

const REQUIRED_GOVERNANCE_FILES = [
  "LICENSE",
  "LICENSE-MIT",
  "NOTICE",
  "THIRD_PARTY_NOTICES.md",
  "LICENSE.zh-CN.md",
  "README.md",
  "TRANSLATION-GLOSSARY.md",
  "SYNC.md",
  "AGENTS.md",
];

const REQUIRED_AUTHORING_DEFAULTS_HEADINGS = [
  "First draft checks",
  "Architecture",
  "Composition and meaning",
  "Evidence and schema",
  "Presentation and modes",
  "ERD",
  "Workflow",
  "Sequence",
  "Dataflow",
  "Lifecycle",
  "Class",
  "Tree",
  "Timeline",
  "Waterfall",
  "Layout and routing",
];

const REQUIRED_IDENTIFIERS = {
  "skills/archify/SKILL.md": [
    "[archify explainer: on-demand]",
    "[archify explainer: proactive]",
    "[archify explainer: always-on]",
    "bin/archify.mjs",
  ],
  "skills/archify-pr/SKILL.md": [
    "[archify pr: on-demand]",
    "[archify pr: proactive]",
    "[archify pr: ask, target=comment]",
    "bin/archify-pr.mjs",
  ],
  "README.md": ["pinocc/archify-zh-cn", "tt-a1i/archify", "Apache-2.0"],
};

const DIAGRAM_TYPES = [
  "architecture",
  "workflow",
  "sequence",
  "dataflow",
  "lifecycle",
  "erd",
  "tree",
  "class",
  "timeline",
  "waterfall",
];

const errors = [];
const warnings = [];
const anchorCache = new Map();

function fail(scope, message) {
  errors.push(`${scope}: ${message}`);
}

function warn(scope, message) {
  warnings.push(`${scope}: ${message}`);
}

function sha256OfFile(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function stripFrontmatter(text) {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const raw = match[1];
  const cleanValue = (val) => {
    if (!val) return "";
    const trimmed = val.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  };
  return {
    raw,
    name: cleanValue(raw.match(/^name:\s*(.+)$/m)?.[1]),
    description: cleanValue(raw.match(/^description:\s*(.+)$/m)?.[1]),
    license: cleanValue(raw.match(/^license:\s*(.+)$/m)?.[1]),
    metadataVersion: cleanValue(raw.match(/^\s+version:\s*(.+)$/m)?.[1]),
    disableModelInvocation: /^disable-model-invocation:\s*true\s*$/m.test(raw),
  };
}

function inspectCodeFences(relPath, text) {
  const lines = text.split(/\r?\n/);
  let openChar = null;
  let openLen = 0;
  let openLine = 0;
  const outsideLines = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(/^[ ]{0,3}(`{3,}|~{3,})(.*)$/);
    if (!openChar) {
      if (match) {
        const marker = match[1];
        const info = match[2];
        if (marker[0] === "`" && info.includes("`")) {
          outsideLines.push(line);
          continue;
        }
        openChar = marker[0];
        openLen = marker.length;
        openLine = i + 1;
      } else {
        outsideLines.push(line);
      }
    } else if (
      match &&
      match[1][0] === openChar &&
      match[1].length >= openLen &&
      match[2].trim() === ""
    ) {
      openChar = null;
      openLen = 0;
      openLine = 0;
    }
  }

  if (openChar) {
    fail(relPath, `第 ${openLine} 行开始的代码围栏未闭合`);
  }

  return outsideLines.join("\n");
}

function stripInlineCode(text) {
  return text.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1/g, " ");
}

function slugifyHeading(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractAnchors(absPath) {
  if (anchorCache.has(absPath)) return anchorCache.get(absPath);
  const content = fs.readFileSync(absPath, "utf8");
  const anchors = new Set();

  for (const match of content.matchAll(/<a\s+(?:id|name)=["']([^"']+)["']\s*>/gi)) {
    anchors.add(match[1]);
  }
  const outside = stripInlineCode(content);
  for (const line of outside.split(/\r?\n/)) {
    const h = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (h) {
      anchors.add(slugifyHeading(h[1]));
    }
  }

  anchorCache.set(absPath, anchors);
  return anchors;
}

function checkRelativeLinks(relPath, textWithoutFences, translatedSet) {
  const cleaned = stripInlineCode(textWithoutFences).replace(/<!--[\s\S]*?-->/g, "");
  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  const baseDir = path.dirname(path.join(REPO_ROOT, relPath));

  let match;
  while ((match = linkRegex.exec(cleaned)) !== null) {
    const rawTarget = match[1].trim().split(/\s+/)[0].replace(/^<|>$/g, "");
    if (!rawTarget) continue;
    if (
      rawTarget === "..." ||
      rawTarget.startsWith("http://") ||
      rawTarget.startsWith("https://") ||
      rawTarget.startsWith("mailto:") ||
      rawTarget.startsWith("/") ||
      rawTarget.includes("<") ||
      rawTarget.includes(">") ||
      rawTarget.includes("{") ||
      rawTarget.includes("}")
    ) {
      continue;
    }

    const [pathPart, anchorPart] = rawTarget.split("#");
    const withoutQuery = (pathPart || "").split("?")[0];
    const resolved = withoutQuery
      ? path.resolve(baseDir, decodeURIComponent(withoutQuery))
      : path.join(REPO_ROOT, relPath);

    if (!fs.existsSync(resolved)) {
      fail(relPath, `相对链接失效: ${rawTarget}`);
      continue;
    }

    if (anchorPart) {
      const targetRel = path.relative(REPO_ROOT, resolved).split(path.sep).join("/");
      if (translatedSet.has(targetRel) && resolved.endsWith(".md")) {
        const anchors = extractAnchors(resolved);
        if (!anchors.has(anchorPart) && !anchors.has(anchorPart.toLowerCase())) {
          fail(relPath, `相对锚点失效: ${rawTarget}（目标 ${targetRel} 缺少 #${anchorPart}）`);
        }
      }
    }
  }
}

function checkLocalizationCoverage(relPath, textWithoutFences) {
  const body = stripInlineCode(stripFrontmatter(textWithoutFences))
    .replace(/https?:\/\/[^\s\)\]]+/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ");

  const cjkCount = (body.match(/[\u4e00-\u9fff]/g) || []).length;
  const asciiAlphaCount = (body.match(/[A-Za-z]/g) || []).length;
  const total = cjkCount + asciiAlphaCount;
  const ratio = total > 0 ? cjkCount / total : 0;

  if (cjkCount === 0) {
    fail(relPath, "正文未检测到中文字符，可能漏翻");
    return;
  }
  if (STRICT && cjkCount < 10) {
    fail(relPath, `中文字符数过少 (${cjkCount})，可能未完整翻译`);
    return;
  }
  if (STRICT && total >= 120 && ratio < 0.1) {
    fail(relPath, `中文占比过低 (${(ratio * 100).toFixed(1)}%)，请检查是否漏翻`);
  } else if (total >= 120 && ratio < 0.25) {
    warn(relPath, `中文占比偏低 (${(ratio * 100).toFixed(1)}%)，建议人工抽查`);
  }
}

function checkAuthoringDefaultsHeadings() {
  const relPath = "skills/archify/references/authoring-defaults.md";
  const absPath = path.join(REPO_ROOT, relPath);
  if (!fs.existsSync(absPath)) return;
  const content = fs.readFileSync(absPath, "utf8");
  const found = new Set(
    content
      .split(/^## /m)
      .slice(1)
      .map((section) => section.split(/\r?\n/, 1)[0].trim()),
  );
  for (const heading of REQUIRED_AUTHORING_DEFAULTS_HEADINGS) {
    if (!found.has(heading)) {
      fail(relPath, `缺少必须原字保留的英文二级标题: ## ${heading}`);
    }
  }
}

function checkRuntimeCli() {
  const archifyCli = path.join(REPO_ROOT, "skills/archify/bin/archify.mjs");
  const archifyPrCli = path.join(REPO_ROOT, "skills/archify-pr/bin/archify-pr.mjs");

  try {
    execFileSync(process.execPath, [archifyCli, "doctor"], {
      cwd: REPO_ROOT,
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    });
  } catch (err) {
    fail("runtime/archify doctor", `执行失败: ${err.stderr || err.message}`);
  }

  for (const type of DIAGRAM_TYPES) {
    try {
      const stdout = execFileSync(process.execPath, [archifyCli, "guide", "--draft", type, "--json"], {
        cwd: REPO_ROOT,
        stdio: ["ignore", "pipe", "pipe"],
        encoding: "utf8",
      });
      const parsed = JSON.parse(stdout);
      if (parsed.ok !== true) {
        fail(`runtime/guide --draft ${type}`, "返回 ok !== true");
      } else if (!/[\u4e00-\u9fff]/.test(String(parsed.instructions || ""))) {
        fail(`runtime/guide --draft ${type}`, "instructions 未包含中文字符（可能未命中中文段落）");
      }
    } catch (err) {
      fail(`runtime/guide --draft ${type}`, `执行失败: ${err.stderr || err.message}`);
    }
  }

  try {
    execFileSync(process.execPath, [archifyPrCli, "--help"], {
      cwd: REPO_ROOT,
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    });
  } catch (err) {
    fail("runtime/archify-pr --help", `执行失败: ${err.stderr || err.message}`);
  }
}

function main() {
  // 1. 校验锁文件与治理文件
  if (!fs.existsSync(LOCK_PATH)) {
    fail("upstream-lock.json", "锁文件不存在，请先运行 sync-upstream.mjs --update-lock");
    reportAndExit(0, 0);
    return;
  }

  let lock;
  try {
    lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
  } catch (err) {
    fail("upstream-lock.json", `JSON 解析失败: ${err.message}`);
    reportAndExit(0, 0);
    return;
  }

  for (const relPath of REQUIRED_GOVERNANCE_FILES) {
    if (!fs.existsSync(path.join(REPO_ROOT, relPath))) {
      fail(relPath, "缺少必要的仓库文件");
    }
  }

  const lockFiles = lock.files ?? {};
  const translatedSet = new Set(["README.md"]);
  for (const [relPath, meta] of Object.entries(lockFiles)) {
    if (meta.translatable) translatedSet.add(relPath);
  }

  const expectedSkillDirs = new Set();
  const expectedMajorMinor = String(lock.upstreamVersion || "").split(".").slice(0, 2).join(".");
  let staticChecked = 0;
  let mdChecked = 0;

  // 2. 校验每个受管文件的存在性与静态哈希
  for (const [relPath, meta] of Object.entries(lockFiles)) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      fail(relPath, "锁文件中记录的文件在工作区缺失");
      continue;
    }

    const skillMatch = relPath.match(/^skills\/([^/]+)\//);
    if (skillMatch) expectedSkillDirs.add(skillMatch[1]);

    if (!meta.translatable) {
      staticChecked += 1;
      const actualHash = sha256OfFile(absPath);
      if (actualHash !== meta.sha256) {
        fail(relPath, "静态资产、代码、许可或内部文档哈希与上游不一致（禁止修改）");
      }
      continue;
    }

    mdChecked += 1;
    const content = fs.readFileSync(absPath, "utf8");

    // 3. 校验 SKILL.md frontmatter
    if (/^skills\/[^/]+\/SKILL\.md$/.test(relPath)) {
      const dirName = relPath.split("/")[1];
      const fm = parseFrontmatter(content);
      if (!fm) {
        fail(relPath, "缺失或损坏的 YAML frontmatter");
      } else {
        if (!fm.name || !/^[a-z0-9-]+$/.test(fm.name) || fm.name !== dirName) {
          fail(relPath, `frontmatter name (${fm.name}) 须为纯 ASCII 且与目录名 (${dirName}) 一致`);
        }
        if (!fm.description) {
          fail(relPath, "frontmatter 缺失 description");
        } else if (fm.description.length > 1024) {
          fail(relPath, `frontmatter description 超过 1024 字符 (${fm.description.length})`);
        }
        if (fm.license !== "Apache-2.0") {
          fail(relPath, `frontmatter license (${fm.license}) 须保持为 Apache-2.0`);
        }
        if (expectedMajorMinor && fm.metadataVersion !== expectedMajorMinor) {
          fail(relPath, `metadata.version (${fm.metadataVersion}) 与上游版本 (${expectedMajorMinor}) 不一致`);
        }
        if (
          typeof meta.disableModelInvocation === "boolean" &&
          fm.disableModelInvocation !== meta.disableModelInvocation
        ) {
          fail(
            relPath,
            `disable-model-invocation 状态 (${fm.disableModelInvocation}) 与上游 (${meta.disableModelInvocation}) 不一致`,
          );
        }
      }
    }

    // 4. 围栏闭合、5. 相对链接与锚点、7. 中文化覆盖率
    const outsideFences = inspectCodeFences(relPath, content);
    checkRelativeLinks(relPath, outsideFences, translatedSet);
    checkLocalizationCoverage(relPath, outsideFences);
  }

  // 同时校验仓库根 README.md
  if (fs.existsSync(path.join(REPO_ROOT, "README.md"))) {
    mdChecked += 1;
    const readmeText = fs.readFileSync(path.join(REPO_ROOT, "README.md"), "utf8");
    const outsideFences = inspectCodeFences("README.md", readmeText);
    checkRelativeLinks("README.md", outsideFences, translatedSet);
    checkLocalizationCoverage("README.md", outsideFences);
  }

  // 检查 skills/ 下是否存在未记录在锁文件中的多余目录
  const skillsDir = path.join(REPO_ROOT, "skills");
  if (fs.existsSync(skillsDir)) {
    for (const item of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (item.isDirectory() && !expectedSkillDirs.has(item.name)) {
        fail(`skills/${item.name}`, "存在未记录在 upstream-lock.json 中的技能目录");
      }
    }
  }

  // 6. 关键英文标题与指令标记校验
  checkAuthoringDefaultsHeadings();
  for (const [relPath, tokens] of Object.entries(REQUIRED_IDENTIFIERS)) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) continue;
    const content = fs.readFileSync(absPath, "utf8");
    for (const token of tokens) {
      if (!content.includes(token)) {
        fail(relPath, `缺失必须原样保留的标识: ${token}`);
      }
    }
  }

  // 8. 真实运行时 CLI 验证
  checkRuntimeCli();

  reportAndExit(mdChecked, staticChecked);
}

function reportAndExit(mdChecked, staticChecked) {
  console.log(
    `校验完成（模式: ${STRICT ? "strict" : "normal"}）：可翻译 Markdown ${mdChecked} 个（含 README.md），静态/代码/许可/内部文档 ${staticChecked} 个。`,
  );

  if (warnings.length > 0) {
    console.warn(`\n告警 (${warnings.length}):`);
    for (const item of warnings) console.warn(`  ! ${item}`);
  }

  if (errors.length > 0) {
    console.error(`\n失败 (${errors.length}):`);
    for (const item of errors) console.error(`  x ${item}`);
    process.exit(1);
  }

  console.log("全部校验通过（含 archify doctor、10 种图表 guide --draft 与 archify-pr --help）。");
  process.exit(0);
}

main();
