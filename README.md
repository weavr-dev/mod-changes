# Left behind

What only your computer has: files that are not committed and commits that are not pushed, in every workspace. A mod for the [Weavr](https://weavr.dev) app.

- One card for each workspace where something lies around, with its branch and the terminals that are open there. A click on a terminal goes there.
- The arrow on a card shows which files and commits.
- It says when the branch was deleted on the server, or when there is no server and this is the only copy.
- It looks every five minutes, right after an agent has stopped, and with the command **Look at every workspace now** (`F1`).

It speaks English and Turkish, as the app does.

## What you need

[`git`](https://git-scm.com). Version 2.45 or later can look everywhere; an older one leaves out repositories that fetch their files only when they are needed.

## What it may do

| Permission | Why |
| --- | --- |
| `run`: `git` | To ask git. A program can do everything you can; this mod only starts `git config --get-regexp`, `git status` and `git log`. It changes, fetches and pushes nothing |
| `folders` | To know where your workspaces are |
| `terminals` | To show which terminals are open there, and to notice when an agent stops |

A repository can name programs in its own settings that git then starts, and a repository can come from anybody. This mod asks git in a way that starts none of them. [`git.js`](git.js) says how.

## Limits

- A repository with filters of its own, such as Git LFS set up only for that repository, is not compared: git would have to start the filter. The card says so.
- Nothing is fetched, so “not pushed” means what git knew of the server the last time.
- It does not look into submodules.
- It asks for up to 50 commits, and shows the first 25 files and 10 commits.

## Install

In the Weavr app, open the page for mods and themes (up to version 1.0.7: **Settings → Mods and designs**). Find **Left behind** in the list, or enter its address:

```text
weavr-dev/mod-changes
```

It is copied to your computer and stays off until you turn it on. Before that, a window names the permissions above.

## Change it

Fork this repository and enter the address of your fork in the app. Or change the copy on your computer: **Open the folder** on the page for mods leads there, and the panel follows what you save. Installing this mod again replaces your changes. What a mod can do is in the [guide for authors](https://github.com/weavr-dev/weavr-app/blob/main/docs/mods.md).

What works without the app has tests: `node --test`, with Node 22.24 or later and no packages.

## Licence

[Apache-2.0](LICENSE). Copyright 2026 The Weavr authors.
