import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { MOST, UNKNOWN, question, readCommits, readFiles, readSettings } from "../git.js";

const SAME = "N... 100644 100644 100644 1111111 2222222";

test("files are read with their names whole", () => {
  const out = ["# branch.oid a1b2c3d4e5f6", "# branch.head refunds", `1 .M ${SAME} src/payments/refunds and totals.rs`,
    `2 R. ${SAME} R100 docs/Ölçü notları.md`, "? old D name.md", "u AA N... 100644 100644 100644 100644 1111111 2222222 3333333 Cargo.lock",
    `1 D. ${SAME} gone.txt`, "? new folder/", ""].join("\0");
  const { branch, commit, files } = readFiles(out);
  assert.deepEqual([branch, commit], ["refunds", "a1b2c3d"]);
  assert.deepEqual(files, [
    { path: "src/payments/refunds and totals.rs", what: "changed" }, { path: "docs/Ölçü notları.md", what: "changed" },
    { path: "Cargo.lock", what: "conflict" }, { path: "gone.txt", what: "deleted" }, { path: "new folder/", what: "new" },
  ]);
});

test("a branch that is gone on the server, and one without a commit", () => {
  const read = (...lines) => readFiles(lines.join("\0"));
  assert.equal(read("# branch.head refunds", "# branch.upstream origin/refunds").gone, true);
  assert.equal(read("# branch.upstream origin/refunds", "# branch.ab +0 -0").gone, false);
  assert.deepEqual([read("# branch.oid (initial)").commit, read("# branch.head (detached)").branch], [null, null]);
});

test("the settings tell of a server, of missing pieces and of filters", () => {
  const read = (...all) => readSettings(all.map(([scope, name]) => `${scope}\0${name}\0`).join(""));
  assert.deepEqual(read(["system", "filter.lfs.clean"], ["global", "filter.lfs.smudge"], ["local", "remote.origin.url"]), { remote: true, partial: false, filters: false });
  assert.equal(read(["local", "filter.own.clean"]).filters, true);
  for (const name of ["remote.origin.promisor", "remote.origin.partialclonefilter", "extensions.partialclone"]) assert.equal(read(["local", name]).partial, true, name);
});

test("commits are lines", () => {
  assert.deepEqual(readCommits("a1b2c3d Refund a whole order\n9f8e7d6 Round totals\n"), ["a1b2c3d Refund a whole order", "9f8e7d6 Round totals"]);
  assert.equal(MOST, 50);
});

// ---- with the real git, so that a version that starts something else is noticed ----

/** A repository of deniz whose settings can name programs. Each one leaves a mark when it is started. */
function trap(t) {
  const root = mkdtempSync(join(tmpdir(), "left-behind-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const [shop, marks] = [join(root, "shop"), join(root, "marks")];
  [shop, marks].forEach((folder) => mkdirSync(folder));
  const plain = (path) => path.replaceAll("\\", "/");
  const git = (args, options = {}) => spawnSync("git", args, { cwd: shop, encoding: "utf8", ...options });
  const set = (...args) => git(["-c", "user.name=deniz", "-c", "user.email=deniz@example.com", "-c", "core.autocrlf=false", ...args]).stdout.trim();
  const write = (name, text) => writeFileSync(join(shop, name), text);
  // The same content with another time: git has to look into the file.
  const touch = (name) => utimesSync(join(shop, name), 1e9, 1e9);
  const program = (mark, at) => {
    const file = join(shop, ".git", at);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `#!/bin/sh\necho x > '${plain(join(marks, mark))}'\n`);
    chmodSync(file, 0o755);
    return plain(file);
  };
  set("init", "-q", "-b", "main");
  write("a.txt", "one\n");
  write("b.txt", "two\n");
  set("add", ".");
  set("commit", "-q", "-m", "First");
  return { shop, set, write, touch, program, marks: () => readdirSync(marks).sort() };
}

/** As the mod asks: with an older git once more without the word it does not know. */
function ask(shop, what) {
  const once = (isOld) => spawnSync("git", question(what, isOld), { cwd: shop, encoding: "utf8" });
  const first = once(false);
  return first.status === UNKNOWN ? once(true) : first;
}

test("a watcher, a hook and a check of signatures are not started", (t) => {
  const { shop, set, write, touch, program, marks } = trap(t);
  const signed = set("cat-file", "commit", "HEAD").replace("\n\n", "\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n abc\n -----END PGP SIGNATURE-----\n\n");
  write(".git/signed", `${signed}\n`);
  set("update-ref", "HEAD", set("hash-object", "-t", "commit", "-w", ".git/signed"));
  set("config", "remote.origin.url", "https://github.com/example/shop");
  set("config", "log.showSignature", "true");
  set("config", "gpg.program", program("check", "check.sh"));
  set("config", "core.fsmonitor", program("watch", "watch.sh"));
  program("hook", "hooks/post-index-change");
  write("a.txt", "changed\n");
  touch("b.txt");
  assert.equal(readSettings(ask(shop, "settings").stdout).filters, false);
  assert.deepEqual(readFiles(ask(shop, "files").stdout).files, [{ path: "a.txt", what: "changed" }]);
  assert.equal(readCommits(ask(shop, "commits").stdout).length, 1);
  assert.deepEqual(marks(), []);
  // Plain git falls for it: the trap is a good one.
  set("status");
  set("log");
  assert.deepEqual(marks(), ["check", "hook", "watch"]);
});

test("a filter of the repository is seen before files are compared", (t) => {
  const { shop, set, write, touch, program, marks } = trap(t);
  set("config", "filter.own.clean", `sh ${program("filter", "filter.sh")}`);
  write(".gitattributes", "*.txt filter=own\n");
  touch("a.txt");
  assert.equal(readSettings(ask(shop, "settings").stdout).filters, true);
  assert.deepEqual(marks(), []);
});

test("a missing piece is not fetched", (t) => {
  const { shop, set, program, marks } = trap(t);
  const tree = set("rev-parse", "HEAD^{tree}");
  rmSync(join(shop, ".git/objects", tree.slice(0, 2), tree.slice(2)), { force: true });
  set("config", "core.repositoryformatversion", "1");
  set("config", "extensions.partialClone", "origin");
  set("config", "remote.origin.promisor", "true");
  set("config", "protocol.ext.allow", "always");
  set("config", "remote.origin.url", `ext::sh ${program("fetch", "fetch.sh")}`);
  assert.equal(readSettings(ask(shop, "settings").stdout).partial, true);
  // An older git cannot be told, and the mod leaves such a repository alone.
  if (spawnSync("git", question("settings", false), { cwd: shop }).status !== UNKNOWN) ask(shop, "files");
  assert.deepEqual(marks(), []);
  set("status");
  assert.deepEqual(marks(), ["fetch"]);
});
