# Left behind

What only your computer has: files that are not committed and commits that are not pushed, in every workspace. A mod for the [Weavr](https://weavr.dev) app.

![The Weavr window with the panel Left behind on the right: a card for each workspace where something lies around](pictures/overview.png)

The pictures show a made-up shop. “Demo Agent” stands for the coding agent you use.

## What you get

A panel on the right side of the window. Each workspace where something lies around has a card with its branch, how many files are **not committed**, how many commits are **not pushed**, and the terminals that are open there. Workspaces in order have no card; they are counted in the last line.

A card also tells you when more care is needed:

- the branch was deleted on the server, but commits are still here;
- there is no server at all, so this is the only copy.

![Two cards from close: the branch of shop-web was deleted on the server, and notes has no server](pictures/only-copy.png)

By itself it asks `git` every five minutes, when a workspace is new, and right after an agent has stopped. It only looks: it commits, fetches, pushes and deletes nothing. It speaks English and Turkish, as the app does.

The panel takes the colours of the app, dark or light, or those of a theme:

![The same panel in the light colours of the app](pictures/overview-light.png)

## How to use it

1. **Open a card** with its arrow to see which files and which commits.

   ![An open card: three changed files, a new folder, and the titles of two commits](pictures/details.png)

2. **Press a terminal** on the card to go there and finish the work.
3. **Look again** with **Look now** at the bottom, or from anywhere with `F1` and the command **Look at every workspace now**.

The cross at the top closes the panel. **Show Left behind** in the command list (`F1`) brings it back.

## What you need

[`git`](https://git-scm.com). Version 2.45 or later can look everywhere; an older one leaves out repositories that fetch their files only when they are needed.

## Settings

Press the sign with the two sliders at the top of the panel. Weavr has this one for every mod with a panel:

| Setting | At first | What it does |
| --- | --- | --- |
| Where it stands | Right | Left, right, top, bottom, or in a window over the terminals |

## What it may do

Weavr names this before you turn it on:

![Weavr asks: Turn on Left behind? Start these programs, which can do everything you can: git](pictures/permissions.png)

| Permission | Why |
| --- | --- |
| `run`: `git` | To ask git. A program can do everything you can; this mod only starts `git config --get-regexp`, `git status` and `git log` |
| `folders` | To know where your workspaces are |
| `terminals` | To show which terminals are open there, and to notice when an agent stops |

It cannot see what is written in a terminal, and it talks to nobody.

A repository can name programs in its own settings that git then starts, and a repository can come from anybody. This mod asks git in a way that starts none of them. [`git.js`](git.js) says how.

## Good to know

- A repository with filters of its own, such as Git LFS set up only for that repository, is not compared: git would have to start the filter. The card says so.
- Nothing is fetched, so “not pushed” means what git knew of the server the last time.
- A new folder counts as one file. It does not look into submodules.
- It asks for up to 50 commits, and shows the first 25 files and 10 commits.

## Install

1. In the Weavr app open **Settings → Mods and themes → Browse** and choose **Left behind**.
2. Press **Install**. It is copied to your computer, and nothing changes yet.
3. A window names what it may do. Read it and press **Turn on**.

Without the list it works too: enter `weavr-dev/mod-changes` at the end of **Installed**.

To take it away, choose **Details** beside it under **Installed**, then **Remove**.

## Change it

Fork this repository and enter the address of your fork in the app. Or change the copy on your computer: **Open the folder** on the same page leads there, and the panel follows what you save. Installing this mod again replaces your changes; the app asks before it does. What a mod can do is in the [guide for authors](https://github.com/weavr-dev/weavr-app/blob/main/docs/mods.md).

What works without the app has tests: `node --test`, with Node 22.24 or later and no packages.

## Licence

[Apache-2.0](LICENSE). Copyright 2026 The Weavr authors.
