import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const defaultWebDir = resolve(here, "..");
const defaultRepoDir = resolve(defaultWebDir, "..");

// Whole, unedited terms for packages that name a licence without including its text. Never shorten these:
// each licence asks for its full wording to travel with the software. PostgreSQL.txt is Npgsql's own copy,
// the only software here that uses that licence.
const licencesDir = join(here, "licences");
const STANDARD_LICENCES = Object.fromEntries(
  readdirSync(licencesDir)
    .filter((file) => file.endsWith(".txt"))
    .map((file) => [
      file.replace(/\.txt$/, ""),
      readFileSync(join(licencesDir, file), "utf8").trimEnd(),
    ]),
);

/** Names of the standard licences in an expression such as "(MPL-2.0 OR Apache-2.0)". */
function standardLicencesIn(expression) {
  return expression
    .split(/[\s()]+/)
    .filter((part) => Object.hasOwn(STANDARD_LICENCES, part));
}

/** Says where a package's terms are printed. Stops the build when there are none to print. */
function pointToStandardLicence(name, licence, referenced) {
  const found = standardLicencesIn(licence);
  if (found.length === 0) {
    throw new Error(
      `${name} has no licence file, and "${licence}" isn't in scripts/licences. Add the full text there.`,
    );
  }
  for (const standard of found) referenced.add(standard);
  return `The full ${found.join(" and ")} terms are in section 4 below.`;
}

function cleanText(text) {
  return text
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function readTag(xml, tag) {
  const match = xml.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"),
  );
  return match ? decodeXml(match[1].trim()) : null;
}

function findNoticeFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((entry) =>
      /^(licen[cs]es?|copying|notices?|third-?party-?notices)([.-]|$)/i.test(
        entry,
      ),
    )
    .filter((entry) => statSync(join(dir, entry)).isFile())
    .sort((a, b) => a.localeCompare(b));
}

function formatAuthor(author) {
  if (!author) return null;
  if (typeof author === "string") return author.trim() || null;
  if (typeof author === "object" && typeof author.name === "string") {
    return author.name.trim() || null;
  }
  return null;
}

function formatRepoUrl(pkg) {
  if (typeof pkg.homepage === "string" && pkg.homepage.trim()) {
    return pkg.homepage.trim();
  }
  const repo = pkg.repository;
  const raw = typeof repo === "string" ? repo : repo?.url;
  if (typeof raw !== "string" || !raw.trim()) return null;
  return raw
    .trim()
    .replace(/^git\+/, "")
    .replace(/\.git$/, "");
}

function collectNpmNotices(webDir, requireNpm, referencedStandardLicences) {
  const lockPath = join(webDir, "package-lock.json");
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const seen = new Map();

  for (const [pkgPath, entry] of Object.entries(lock.packages ?? {})) {
    if (!pkgPath) continue;
    const name = pkgPath.replace(/^.*node_modules\//, "");
    const includeAlways = name === "svelte";
    if (entry.dev && !includeAlways) continue;

    const version = entry.version ?? "unknown";
    const key = `${name}@${version}`;
    if (seen.has(key)) continue;

    const absDir = join(webDir, pkgPath);
    if (requireNpm && !existsSync(absDir)) {
      throw new Error(`Missing installed npm package folder: ${absDir}`);
    }
    let pkgJson = {};
    const pkgJsonPath = join(absDir, "package.json");
    if (existsSync(pkgJsonPath)) {
      pkgJson = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
    }

    let licence =
      typeof pkgJson.license === "string"
        ? pkgJson.license
        : typeof entry.license === "string"
          ? entry.license
          : "See notice below";
    if (licence === "BDS-3-Clause") {
      licence = "BSD-3-Clause";
    }

    const noticeFiles = findNoticeFiles(absDir).map((filename) => ({
      filename,
      content: cleanText(readFileSync(join(absDir, filename), "utf8")),
    }));

    const pointer = noticeFiles.some((file) =>
      /^(licen|copying)/i.test(file.filename),
    )
      ? null
      : pointToStandardLicence(key, licence, referencedStandardLicences);

    seen.set(key, {
      name,
      version,
      licence,
      author: formatAuthor(pkgJson.author),
      url: formatRepoUrl(pkgJson),
      noticeFiles,
      pointer,
    });
  }

  return [...seen.values()].sort((a, b) =>
    `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`),
  );
}

function collectNugetNotices(
  repoDir,
  nugetDir,
  requireNuget,
  referencedStandardLicences,
) {
  const csprojPath = join(
    repoDir,
    "src/Hortiplanner.Api/Hortiplanner.Api.csproj",
  );
  const lockPath = join(repoDir, "src/Hortiplanner.Api/packages.lock.json");

  if (!existsSync(csprojPath) || !existsSync(lockPath)) {
    if (requireNuget) {
      throw new Error(`Could not find ${csprojPath} or ${lockPath}`);
    }
    return { packages: [], sharedNotices: [] };
  }

  const csproj = readFileSync(csprojPath, "utf8");
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const targetDeps = lock.dependencies?.["net10.0"] ?? {};

  const directRuntime = [
    ...csproj.matchAll(
      /<PackageReference\s+Include="([^"]+)"(?![^>]*PrivateAssets="all")/g,
    ),
  ].map((match) => match[1]);

  const visited = new Set();
  const queue = [...directRuntime];
  while (queue.length > 0) {
    const pkg = queue.shift();
    if (visited.has(pkg) || !targetDeps[pkg]) continue;
    visited.add(pkg);
    for (const dep of Object.keys(targetDeps[pkg].dependencies ?? {})) {
      queue.push(dep);
    }
  }

  const packages = [];
  const sharedThirdPartyByHash = new Map();

  for (const name of [...visited].sort((a, b) => a.localeCompare(b))) {
    const version = targetDeps[name].resolved;
    const pkgDir = join(nugetDir, name.toLowerCase(), version.toLowerCase());
    if (!existsSync(pkgDir)) {
      if (requireNuget) {
        throw new Error(`Missing NuGet package folder in cache: ${pkgDir}`);
      }
      packages.push({
        name,
        version,
        licence: "not looked up",
        copyright: null,
        authors: null,
        url: null,
        licenceText: null,
        noticeText: null,
        pointer: "This package wasn't on the computer that made this file.",
        sharedNoticeRef: null,
      });
      continue;
    }

    const nuspecPath = join(pkgDir, `${name.toLowerCase()}.nuspec`);
    const nuspec = existsSync(nuspecPath)
      ? readFileSync(nuspecPath, "utf8")
      : "";
    const licenceTag = nuspec.match(
      /<license\s+type="([^"]+)">([^<]+)<\/license>/i,
    );
    const licenceType = licenceTag?.[1]?.toLowerCase() ?? null;
    const licenceValue = licenceTag ? decodeXml(licenceTag[2].trim()) : null;
    const copyright = readTag(nuspec, "copyright");
    const authors = readTag(nuspec, "authors");
    const url = readTag(nuspec, "projectUrl");

    let licenceText = null;
    if (licenceType === "file" && licenceValue) {
      const candidate = join(pkgDir, licenceValue);
      if (existsSync(candidate)) {
        licenceText = cleanText(readFileSync(candidate, "utf8"));
      }
    }

    const files = findNoticeFiles(pkgDir);
    if (!licenceText) {
      const licFile = files.find((f) => /^(licen[cs]e|copying)/i.test(f));
      if (licFile) {
        licenceText = cleanText(readFileSync(join(pkgDir, licFile), "utf8"));
      }
    }

    const licenceLabel =
      licenceType === "expression" && licenceValue
        ? licenceValue
        : licenceValue || "See notice below";

    const pointer = licenceText
      ? null
      : pointToStandardLicence(
          `${name} ${version}`,
          licenceLabel,
          referencedStandardLicences,
        );
    const noticeFile = files.find((f) => /^notice/i.test(f));
    const noticeText = noticeFile
      ? cleanText(readFileSync(join(pkgDir, noticeFile), "utf8"))
      : null;

    let sharedNoticeRef = null;
    const thirdPartyFile = files.find((f) =>
      /^third-?party-?notices.*\.txt$/i.test(f),
    );
    if (thirdPartyFile) {
      const content = cleanText(
        readFileSync(join(pkgDir, thirdPartyFile), "utf8"),
      );
      const hash = createHash("sha256")
        .update(content)
        .digest("hex")
        .slice(0, 12);
      if (!sharedThirdPartyByHash.has(hash)) {
        sharedThirdPartyByHash.set(hash, {
          id: `NUGET-NOTICE-${sharedThirdPartyByHash.size + 1}`,
          packages: [],
          content,
        });
      }
      const shared = sharedThirdPartyByHash.get(hash);
      shared.packages.push(`${name} ${version}`);
      sharedNoticeRef = shared.id;
    }

    packages.push({
      name,
      version,
      licence: licenceLabel,
      copyright,
      authors,
      url,
      licenceText,
      noticeText,
      pointer,
      sharedNoticeRef,
    });
  }

  return {
    packages,
    sharedNotices: [...sharedThirdPartyByHash.values()],
  };
}

export function generateThirdPartyNotices({
  webDir = defaultWebDir,
  repoDir = defaultRepoDir,
  nugetDir = process.env.NUGET_PACKAGES ||
    join(homedir(), ".nuget", "packages"),
  typstDir = null,
  requireNpm = false,
  requireNuget = false,
  requireTypst = false,
} = {}) {
  const referencedStandardLicences = new Set();
  const npmPackages = collectNpmNotices(
    webDir,
    requireNpm,
    referencedStandardLicences,
  );
  const nuget = collectNugetNotices(
    repoDir,
    nugetDir,
    requireNuget,
    referencedStandardLicences,
  );

  // Typst's release has a NOTICE for the fonts and code inside it, and its licence asks for that to be passed on too.
  const typstFiles = ["LICENSE", "NOTICE"].flatMap((filename) => {
    const path = typstDir && join(typstDir, filename);
    if (path && existsSync(path)) {
      return [{ filename, content: cleanText(readFileSync(path, "utf8")) }];
    }
    if (requireTypst)
      throw new Error(`Missing Typst's ${filename} file: ${path}`);
    return [];
  });

  const lines = [
    "THIRD-PARTY SOFTWARE NOTICES AND INFORMATION",
    "============================================",
    "",
    "Hortiplanner incorporates open-source components from the projects listed",
    "below. Hortiplanner itself is licensed under the GNU Affero General Public",
    "License, version 3 or later (AGPL-3.0-or-later).",
    "",
    "----------------------------------------------------------------------------",
    `1. WEB CLIENT PACKAGES (${npmPackages.length})`,
    "----------------------------------------------------------------------------",
    "",
  ];

  for (const pkg of npmPackages) {
    lines.push(`Package: ${pkg.name} ${pkg.version}`);
    lines.push(`Licence: ${pkg.licence}`);
    if (pkg.author) lines.push(`Author: ${pkg.author}`);
    if (pkg.url) lines.push(`Source: ${pkg.url}`);
    if (pkg.pointer) lines.push(`Terms: ${pkg.pointer}`);
    for (const file of pkg.noticeFiles) {
      lines.push("", `--- ${file.filename} ---`, file.content);
    }
    lines.push("");
    lines.push(
      "----------------------------------------------------------------------------",
    );
    lines.push("");
  }

  lines.push(`2. SERVER (.NET / NUGET) PACKAGES (${nuget.packages.length})`);
  lines.push(
    "----------------------------------------------------------------------------",
  );
  lines.push("");

  for (const pkg of nuget.packages) {
    lines.push(`Package: ${pkg.name} ${pkg.version}`);
    lines.push(`Licence: ${pkg.licence}`);
    if (pkg.authors) lines.push(`Authors: ${pkg.authors}`);
    if (pkg.copyright) lines.push(`Copyright: ${pkg.copyright}`);
    if (pkg.url) lines.push(`Source: ${pkg.url}`);
    if (pkg.sharedNoticeRef) {
      lines.push(
        `Additional third-party notices: See ${pkg.sharedNoticeRef} below.`,
      );
    }
    if (pkg.pointer) lines.push(`Terms: ${pkg.pointer}`);
    if (pkg.licenceText) lines.push("", pkg.licenceText);
    if (pkg.noticeText) lines.push("", pkg.noticeText);
    lines.push("");
    lines.push(
      "----------------------------------------------------------------------------",
    );
    lines.push("");
  }

  if (nuget.sharedNotices.length > 0) {
    lines.push("2a. ADDITIONAL THIRD-PARTY NOTICES BUNDLED BY NUGET PACKAGES");
    lines.push(
      "----------------------------------------------------------------------------",
    );
    lines.push("");
    for (const shared of nuget.sharedNotices) {
      lines.push(`${shared.id} (included by: ${shared.packages.join(", ")})`);
      lines.push("");
      lines.push(shared.content);
      lines.push("");
      lines.push(
        "----------------------------------------------------------------------------",
      );
      lines.push("");
    }
  }

  lines.push("3. BUNDLED TOOLS (TYPST)");
  lines.push(
    "----------------------------------------------------------------------------",
  );
  lines.push("");
  lines.push("Tool: Typst");
  lines.push("Licence: Apache-2.0");
  lines.push("Source: https://github.com/typst/typst");
  lines.push("");
  if (typstFiles.length === 0) {
    referencedStandardLicences.add("Apache-2.0");
    lines.push("Terms: The full Apache-2.0 terms are in section 4 below.");
  }
  for (const file of typstFiles) {
    lines.push(`--- ${file.filename} ---`, file.content, "");
  }
  lines.push("");
  lines.push(
    "----------------------------------------------------------------------------",
  );
  lines.push("");

  const orderedStandards = [...referencedStandardLicences].sort((a, b) =>
    a.localeCompare(b),
  );
  if (orderedStandards.length > 0) {
    lines.push("4. STANDARD LICENCE TEXTS REFERENCED ABOVE");
    lines.push(
      "----------------------------------------------------------------------------",
    );
    lines.push("");
    for (const key of orderedStandards) {
      lines.push(`=== ${key} ===`);
      lines.push("");
      lines.push(STANDARD_LICENCES[key]);
      lines.push("");
      lines.push(
        "----------------------------------------------------------------------------",
      );
      lines.push("");
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

/** The npm packages whose code a finished web build contains, from the file names rolled into it. */
export function bundledPackages(bundle) {
  const names = new Set();
  for (const chunk of Object.values(bundle)) {
    for (const id of chunk.moduleIds ?? []) {
      const match = id
        .replaceAll("\\", "/")
        .match(/.*\/node_modules\/((?:@[^/]+\/)?[^/]+)/);
      if (match) names.add(match[1]);
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}

/** Packages in the build that the notices leave out. There should never be any. */
export function packagesWithoutNotice(bundle, notices) {
  return bundledPackages(bundle).filter(
    (name) => !notices.includes(`\nPackage: ${name} `),
  );
}

function parseArgs(argv) {
  const options = {
    out: null,
    nugetDir: undefined,
    typstDir: null,
    requireNpm: false,
    requireNuget: false,
    requireTypst: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out" && argv[i + 1]) {
      options.out = argv[++i];
    } else if (arg === "--nuget-dir" && argv[i + 1]) {
      options.nugetDir = argv[++i];
    } else if (arg === "--typst-dir" && argv[i + 1]) {
      options.typstDir = argv[++i];
    } else if (arg === "--require-npm") {
      options.requireNpm = true;
    } else if (arg === "--require-nuget") {
      options.requireNuget = true;
    } else if (arg === "--require-typst") {
      options.requireTypst = true;
    }
  }
  return options;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = parseArgs(process.argv.slice(2));
  const text = generateThirdPartyNotices(args);
  if (args.out) {
    mkdirSync(dirname(resolve(args.out)), { recursive: true });
    writeFileSync(args.out, text, "utf8");
    console.log(`Wrote ${args.out} (${text.length} bytes)`);
  } else {
    process.stdout.write(text);
  }
}
