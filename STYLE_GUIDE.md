# smittix.net style guide

How the site should read, so new pages sound like the rest of it. The short
version: write it the way James would explain it to another technical person
over a brew.

## Who's talking

Everything is first person, James Smith (smittix). British, technical,
experienced, fairly informal and straightforward. Confident without showing
off. Not a marketing department, not a motivational speaker.

The best reference is James's own writing, not this file. Before writing
anything substantial, read a couple of these:

- [iNTERCEPT – How A Small RF Experiment Turned Into A Community SIGINT Platform](https://www.covertswarm.com/post/intercept-rf-experiment-community-sigint-platform) (2026): the clearest example of his current voice.
- `content/research/cve-2024-44678.md`, "How I found it": plain, specific, a bit of humour ("practically screamed 'hack me'").
- `content/posts/reporting-ssltls-issues-the-easy-way-with-yanp.md` (2017): opens with a question and answers it ("What's YANP I hear you ask?").

What those have in common:

- They start with the point or a personal hook, not a preamble.
- Short paragraphs, sometimes one line. Then a longer one when the detail needs it.
- Technical terms are used without apology. Basic concepts aren't explained to a technical reader.
- Other people get credit by name.
- The humour is dry and occasional ("Boring, I know." "Shock horror! It's built with AI").
- Posts sign off with "Smittix". Radio-flavoured pieces can end "73".

## Rules

- British English: organisation, licence (noun) / license (verb), colour, analyse, programme (but "program" for software).
- First person. Contractions where they'd be said out loud.
- Vary sentence and paragraph length.
- Be specific. Name the product, the version, the CVE, the year.
- State achievements as facts and let them stand. No adjectives doing the work.
- Not every paragraph needs a conclusion. Stop when you've said it.
- Don't repeat the same facts on every page. The CV has the detail; other pages link to it.
- Use headings only when a page is long enough to need them.
- Go easy on em dashes. A full stop or a comma usually works better.
- Don't undersell real work either. iNTERCEPT is not "a little project".
- It isn't selling anything. The aim is that people understand what James does, what he's done and what he's interested in. No calls to action, no "services", no "As seen in" banners.
- Not every interest is a statement about his professional identity. Some things he does because they're interesting, and the copy can just say so.
- Approachable, but not self-deprecating about real achievements. Building a team of more than 20, CHECK accreditation, published CVEs and iNTERCEPT are stated plainly, without exaggeration and without apology.
- Informal British phrases James actually uses ("at the minute", "quite a bit", "a fair amount of time") are fine where they fit. Don't sprinkle them into every paragraph.
- No manufactured opinions, anecdotes or personal stories. If James hasn't said it or written it, it doesn't go in.
- Avoid repeated sentence shapes, forced humour and dramatic closing lines.

## What each page is for

Each page has one job. If something belongs to another page, link to it rather than repeating it.

- The Bridewell numbers (one tester to more than 20, CHECK accreditation) belong on Home, the CV, the media bio and `whoami`. About tells the career as a story in two short paragraphs and links to the CV.
- The iNTERCEPT origin story (December 2025, the YouTube video over Christmas) is told once, on Projects. Elsewhere just link to it.
- Say why radman exists ("didn't fancy doing it by hand") once, on Projects.
- Research links to Writing and Media once, in its "Elsewhere" section.

| Page | Purpose |
|---|---|
| Home | Who James is and what there is to explore |
| About | James as a person |
| CV | Professional experience and achievements |
| Research | Evidence of security research (CVEs, write-ups) |
| AI | Technical interests and experimentation with AI |
| Projects | Things he's built |
| Radio | Amateur radio and RF |
| Lab | Equipment, infrastructure and experiments |
| Photography | A personal interest (unpublished until there are photos) |
| Media | Articles, quotes, podcasts, webinars: external recognition and contributions |
| Writing | The full list of articles he's written |
| Now | What he's doing at the minute. Short and informal, not another About |

## Avoid

Phrases that sound written by a committee or a chatbot. This list isn't exhaustive; if a sentence would fit on any security company's About page, rewrite it.

- "At the intersection of…", "where curiosity meets innovation"
- "ever-evolving landscape", "in today's rapidly evolving world"
- "pushing the boundaries", "leveraging cutting-edge technology"
- "driven by a passion for…", "my journey", "from a young age"
- "delving into", "navigating the complexities", "a testament to"
- "whether it's X or Y", "more than just…", "it's not just X, it's Y"
- "making the digital world a safer place", "one vulnerability at a time"
- "what started as a small experiment…" (James can say this about iNTERCEPT in his own article; the site shouldn't keep repeating it)
- "for me, security isn't just a profession…"
- "results-driven", "proven track record", "passionate about"
- Three-item lists in every sentence
- Forced hacker slang ("pwned", "1337", "hack the planet")
- Self-deprecation that misrepresents scale: "just a little project", "a handful of tools", "something I threw together"

## Facts

- Don't invent anything: experience, dates, team sizes, clients, figures, kit, opinions, anecdotes. If it isn't in the repo or a public source James is attributed in, ask him.
- Career length: "over 20 years" or "over two decades in technology and security". Never give a start year for security work.
- Title: **Red Team Lead** at CovertSwarm. Use exactly that, with no "Hive" prefix or variant, even where a CovertSwarm page uses one.
- Government work is "government work under strict rules". Never name departments or agencies, and never describe secrecy levels, vetting or security classifications.
- Don't name or tease unreleased, private or work tools. For AI tooling, use James's own sentence (see AI below) rather than "tools in the works".
- Unpublished vulnerabilities, private research, confidential projects and employer-owned work stay off the site.
- The only photo of James is the illustrated avatar (`static/images/avatar-*`).

### Confirmed timeline (December 2026)

The About page, the CV and the terminal (`whoami`, `cv`) must agree with this.

| When | Role |
|---|---|
| Nov 2025 to now | Red Team Lead, CovertSwarm |
| Sep 2018 to Nov 2025 | Bridewell: Principal Security Consultant and Team Lead, then Head of Penetration Testing (Jul 2019), then Head of Offensive Security (Sep 2021). Built the offensive security function from one tester to more than 20. Led the company through NCSC CHECK accreditation. |
| Jan 2016 to Sep 2018 | DXC Technology: CHECK Team Member (one entry; no separate penetration tester role). Write "part of the CHECK team at DXC". Say NCSC, never the name of its predecessor body. |
| 2006 to 2015 | IT Manager, The Health Store |
| Mar 2009 to May 2012 | Co-founder and MD, CompuSol Ltd (alongside The Health Store) |
| 2003 to 2005 | Systems Administrator, Centralised Services |

- Don't change these dates because of when an employer's website dated an article, and don't comment publicly on any mismatch.
- Don't invent responsibilities for earlier roles to fill gaps.

### Qualifications

- CRT, CPSA, CSTM, CEH, MCSE and MCP have all lapsed. They sit together under "Previously held certifications" and none is ever presented as current. There is no "current certifications" group.
- No school qualifications (A Levels were removed at James's request).
- There is no downloadable or PDF CV. The online CV is the only public version; anyone who needs a formal copy can email him. Don't add download or print buttons.

### AI

- Hardware: "AMD Radeon RX 7900 XT with 20GB of VRAM" (confirmed 9 Dec 2026). No other specs.
- For his AI tooling, use this sentence as written: "I'm currently spending quite a bit of time developing and experimenting with AI-assisted security research tooling, particularly around autonomous vulnerability discovery, source code analysis and evaluating how reliably LLMs can conduct technical research."
- Tools (llama.cpp and llama-server, Ollama, LM Studio, OpenAI Codex, Claude Code, OpenAI and Anthropic models, Qwen, GGUF and quantised open-weight models) are examples. Mention them where useful, once; don't build inventories or repeat the list on every page.
- No claims about how well his experiments have worked, no benchmarks he hasn't published, and nothing about confidential or employer AI work.
- The angle is practical: separating genuine research capability from apparent capability. Finding something that looks like a vulnerability isn't the same as showing it is one.

### Radio and lab

- SDRs: "RTL-SDR Blog V3 and V4 receivers". Don't give a number of receivers or say what each is used for.

- "A Proxmox cluster". No node counts, specs, storage, extra network kit, topology, addresses, management interfaces or firewall details.
- It should read like things James enjoys working on, not an infrastructure case study.

### Media and publications

- Five separate kinds of thing, never mixed together: articles he wrote (`/writing/`), original research (`/research/`), media quotes, podcasts and interviews, webinars and speaking (all on `/media/`).
- Before adding anything: open the original, check the title, date and URL, and check the James Smith quoted is him (Bridewell or CovertSwarm in the byline or attribution). If it can't be verified, leave it out. No made-up headlines, dates or quotes.
- If a date can't be verified, don't guess: use the month if that's all that's certain, or "on demand" for recorded webinars.
- Outlet names are shown as small text labels. No logos or "As seen in" strips.

### Photography

- James's own photos only. No generated or stock images, and no placeholders.
- Don't invent what kind of photography he does, what camera he uses or where photos were taken. Captions only if he supplies them.
- Don't tie it to security, radio or his career. It's a personal interest.
- Add photos with `scripts/add-photo.sh`, which strips all metadata (EXIF, GPS, serial numbers) and checks nothing survived, then list them in `data/photos.yaml` and set `draft: false` in `content/photography.md`.

### Now

- James's own words, kept short. The "Last updated" value in `content/now.md` front matter is set by hand when the text changes, never at build time.

## Terminology

| Write | Not |
|---|---|
| iNTERCEPT | Intercept, INTERCEPT (in prose) |
| smittix | Smittix (except as a sign-off) |
| M7JZS | m7jzs (outside the terminal) |
| CovertSwarm, Bridewell, DXC | Covert Swarm, Bridewell Consulting (except where historically accurate) |
| NCSC CHECK | CHECK scheme accreditation |
| SDR, SIGINT, RF, OT, IT, AI, LLM, CVE, CNI | sdr, sigint, Ot… |
| Fedora, Linux, Kali, Pi-hole, xrdp | fedora, linux, PiHole, XRDP |
| WiFi (in site copy), Wi-Fi (in publisher titles) | |
| penetration testing, pen test (informal) | pentesting |
| red teaming, red team | Red-Teaming |

Acronyms are upper case in prose. The terminal output is lower case for
ordinary words, but acronyms and proper names that would look wrong in lower
case (IT, OT, AI, SDR, SIGINT, CVE IDs, CHECK, DXC) keep their capitals.

## The terminal

- Short output, then a link to the page with the detail.
- Lower case, plain, a little dry. Same voice as the rest of the site.
- Every command's text comes from the same data files or pages as the plain site (`data/*.yaml`, page front matter). Don't hard-code facts into `layouts/index.html` that also live elsewhere.
- Easter eggs must be obviously fictional, run entirely in the browser and never store or send what someone types. The interface preference in localStorage is the only stored value.
- The terminal must never be the only way to reach something. Every command has a page.

## CV

The CV can be a little more formal than the rest of the site, but it still
sounds like a person. Lead bullets with what was done, keep them to one
sentence where possible, and use numbers only when they're verified. Multiple
roles at one organisation are shown as progression under the organisation.

## Old posts

Historical posts stay as they were. Don't rewrite them to match this guide.
Posts before 2020 get an automatic "Old post" notice; set `historical: true`
in front matter to add it to a newer post whose instructions have aged, or
`historical: false` to remove it. Typo fixes and broken-link fixes are fine.

## Examples

Homepage, before:

> Red Team Lead at CovertSwarm. I get paid to break into things, and I publish what I find so it gets fixed. Over two decades in IT and security, from systems administration and IT management through to…

After:

> I get paid to break into things. In my spare time, I tend to do much the same.

AI, before:

> I spend a lot of my time on AI inference… and I've built a handful of tools on top of that.

After (James's own direction, Dec 2026):

> I'm spending quite a bit of time looking at what LLMs can actually do when it comes to security research. There are plenty of claims about AI finding vulnerabilities, but I'm more interested in how reliably it can do it, how much of a codebase it actually investigates and whether the findings stand up to scrutiny.

Lab, after:

> Part radio shack, part security research lab and part workshop. … It's rarely finished, but that's half the fun.

## Deployment

- `.github/workflows/hugo.yml` deploys on pushes to `main` and manual runs only. No `pull_request` trigger, so fork code never runs with a token.
- Permissions are per job: the build job is read-only, only the deploy job can write to Pages, and the `github-pages` environment accepts `main` only.
- Pin every action to a full commit SHA, with the tag in a comment. When updating, look up the new tag's commit and change both.
- The Hugo `.deb` is checked against its published SHA-256.
- No personal access tokens. The stats refresh uses the job's own read-only `GITHUB_TOKEN` and only talks to `api.github.com`.
- The workflow never commits, so it can't trigger itself. If a scheduled rebuild is ever wanted, add a `schedule` trigger that only builds and deploys.
- GitHub figures are shown with the date they're from. Missing figures are hidden, never shown as 0.
- Only `public/` is uploaded. Anything not meant for the public must stay out of `content/` and `static/`.

## Where things live

| What | Where |
|---|---|
| CV content | `data/cv.yaml` (web CV and terminal `cv`; `span` is the terminal's date range) |
| Projects | `data/projects.yaml`, iNTERCEPT details in `data/intercept.yaml` |
| GitHub stats | `data/github/`, refreshed at deploy time by `scripts/update-github-stats.py`; commit a fresh copy now and then as the fallback |
| Articles elsewhere | `data/writing.yaml` |
| Media quotes, podcasts, webinars, coverage | `data/media.yaml` |
| Radio station | `data/radio.yaml` |
| Now | `content/now.md` (text and the hand-set `updated` value; the terminal reads the same file) |
| Reading | `data/reading.yaml` |
| Photography | `data/photos.yaml`, `content/photography.md`, `scripts/add-photo.sh` |
| Review screenshots | Not committed. Keep them in `refine-shots/` or a `*-review-shots/` folder (both ignored by git) |
| Lab notes | `content/notes/` (unpublished until the first note; see `_index.md`) |
