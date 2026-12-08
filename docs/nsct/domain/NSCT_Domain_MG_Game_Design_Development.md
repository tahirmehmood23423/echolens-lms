# NSCT Game Design and Development: Complete Preparation Guide (BS MG Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Multimedia & Gaming). It follows the HEC NSCT 2027 course outline for Game Design and Development.

## Course Map

| # | Topic |
|---|-------|
| 1 | History of games |
| 2 | Game genres and platforms |
| 3 | Elements of game design: the MDA framework |
| 4 | Core mechanics, balance and player experience |
| 5 | The game design document |
| 6 | Level design |
| 7 | Storytelling and narrative design |
| 8 | Game development life cycle and team roles |
| 9 | Introduction to a game engine (Unity) |
| 10 | The game loop |
| 11 | Asset pipeline |
| 12 | Prototyping, playtesting and iteration |
| 13 | Monetisation and publishing |
| 14 | Master fact sheet |

---

# 1. History of Games

## 1.1 What a Game Is
A game is a voluntary activity with **goals**, **rules**, **conflict/challenge**, **feedback** and an **outcome**, played for enjoyment. Salen and Zimmerman: "a system in which players engage in an artificial conflict, defined by rules, that results in a quantifiable outcome." Key ideas: **play**, the **magic circle** (the special space of the game), **interactivity**.

## 1.2 Timeline of Digital Games
| Period | Milestones |
|--------|-----------|
| 1950s–60s | early experiments: *Tennis for Two* (1958), *Spacewar!* (1962) on university computers |
| 1970s | **arcade era**: *Pong* (1972, Atari), *Space Invaders* (1978); home consoles (Magnavox Odyssey 1972, Atari 2600 1977) |
| Early 1980s | golden age of arcades (*Pac-Man*, *Donkey Kong*); **video game crash of 1983** (market flooded with low-quality games) |
| Mid 1980s–90s | Nintendo Entertainment System revives consoles; platformers; Game Boy (handheld, 1989); 16-bit era (SNES, Sega Genesis) |
| 1990s | **3-D graphics** (PlayStation 1994, Nintendo 64), first-person shooters on PC, CD-ROM games, real-time strategy, online multiplayer begins |
| 2000s | PlayStation 2 (best-selling console), Xbox and Xbox Live, MMORPGs, motion controls (Wii 2006), digital distribution (Steam 2003) |
| 2007+ | **mobile and casual games** (iPhone App Store 2008), free-to-play, social games, indie games boom |
| 2010s+ | eSports, live-service games, battle royale, VR/AR (Oculus Rift 2016, AR mobile games), cloud gaming, streaming (Twitch) |

## 1.3 Pakistani and Regional Industry
A growing game development sector in Pakistan (Lahore, Karachi, Islamabad studios) focused on mobile and casual games, outsourcing art and development, plus university game programmes and game jams.

---

# 2. Game Genres and Platforms

## 2.1 Genres
| Genre | Features |
|-------|----------|
| **Action** | reflexes, hand-eye coordination; platformers, fighting, beat 'em up |
| **Shooter** | first-person (FPS) or third-person (TPS) ranged combat |
| **Action-adventure** | exploration + combat + puzzles |
| **Adventure** | story and puzzles (point-and-click, visual novels) |
| **Role-playing (RPG)** | character progression, stats, quests; JRPG, action RPG, **MMORPG** |
| **Strategy** | planning; **real-time (RTS)**, **turn-based (TBS)**, 4X (explore, expand, exploit, exterminate), tower defence, MOBA |
| **Simulation** | model real activities: vehicles, life sims, city builders, management/tycoon |
| **Sports and racing** | real or fantasy sports, driving |
| **Puzzle** | logic, matching, physics puzzles |
| **Casual / hyper-casual** | simple controls, short sessions (mobile) |
| **Survival, horror, sandbox, rhythm, roguelike, battle royale, serious games** | |

**Serious games** have purposes beyond entertainment: education, training, health, advertising ("advergames"); **gamification** applies game elements (points, badges, leaderboards) to non-game contexts.

## 2.2 Platforms
PC (Windows, Mac, Linux), consoles (PlayStation, Xbox, Nintendo Switch), **mobile** (Android, iOS; largest player base), web (HTML5/WebGL), VR/AR headsets, handhelds, cloud gaming.
- Platform affects **input** (keyboard/mouse, gamepad, touch, motion), **screen size**, **performance budget**, **session length** and **business model**.

## 2.3 Player Types
- **Bartle's taxonomy** (MUD players): **Achievers** (goals, points), **Explorers** (discover the world), **Socialisers** (interact with players), **Killers** (compete with/dominate others).
- Other models: Quantic Foundry motivations, casual vs core vs hardcore, target audience and age ratings (**ESRB**, **PEGI**).

---

# 3. Elements of Game Design: the MDA Framework

## 3.1 MDA (Hunicke, LeBlanc and Zubek, 2004)
- **Mechanics:** the rules, components and algorithms (jumping, shooting, scoring, resource costs).
- **Dynamics:** the run-time behaviour that emerges when players interact with mechanics (strategies, bluffing, rushing).
- **Aesthetics:** the emotional responses evoked in players.
- **Designers** work from mechanics → dynamics → aesthetics; **players** experience aesthetics → dynamics → mechanics.

## 3.2 The Eight Kinds of Fun (MDA aesthetics)
**Sensation** (sense-pleasure), **Fantasy** (make-believe), **Narrative** (drama), **Challenge** (obstacle course), **Fellowship** (social framework), **Discovery** (uncharted territory), **Expression** (self-discovery, creativity), **Submission** (pastime).

## 3.3 Other Frameworks
- **Schell's elemental tetrad:** **mechanics**, **story**, **aesthetics** (look and sound), **technology**, all supporting the experience.
- **Formal elements (Fullerton):** players, objectives, procedures, rules, resources, conflict, boundaries, outcome. **Dramatic elements:** challenge, play, premise, character, story.
- **Core loop:** the primary repeated cycle of actions (e.g. explore → fight → collect loot → upgrade → explore). Secondary/meta loops add long-term goals.

---

# 4. Core Mechanics, Balance and Player Experience

## 4.1 Types of Mechanics
Movement, combat, resource management, economy (sources and sinks), building/crafting, progression (levels, experience points, skill trees), chance (dice, random drops), physics, puzzles, social/trading, time pressure.

## 4.2 Rules and Feedback
- **Operational rules** (how to play), **constitutive rules** (underlying logic), **implicit rules** (etiquette).
- **Feedback loops:** **positive feedback** amplifies success (snowballing: the leader gets stronger) → games end decisively; **negative feedback** stabilises (catch-up mechanics such as rubber-banding in racing games) → games stay close.
- Clear, immediate **feedback** (sound, animation, UI) teaches players.

## 4.3 Balance
- **Symmetric** (same start for all players) vs **asymmetric** (different abilities balanced overall).
- **Dominant strategy** (one choice always best) is a design flaw; use counters (**rock-paper-scissors** intransitive relationships).
- **Difficulty curve:** gradually increasing challenge with rests; **dynamic difficulty adjustment**.
- Economy balancing: sources vs sinks, inflation control; use spreadsheets and simulations.
- **Expected value** in chance mechanics: e.g. a loot drop with 10% chance of 100 gold and 90% chance of 10 gold → EV = 10 + 9 = **19 gold**.

## 4.4 Player Experience
- **Flow (Csikszentmihalyi):** deep enjoyment when **challenge matches skill**; too hard → anxiety, too easy → boredom.
- **Meaningful choices** (Sid Meier: "a game is a series of interesting decisions"), agency, mastery, autonomy, competence and relatedness (**self-determination theory**).
- **Onboarding/tutorials:** teach through play, introduce one mechanic at a time.
- **Game feel / "juice":** responsive controls, screen shake, particles, sound.
- **UX and UI:** HUD (health, score, minimap), menus, diegetic UI, accessibility (remappable controls, colour-blind modes, subtitles, difficulty options).

---

# 5. The Game Design Document

## 5.1 Purpose
The **GDD** is the living blueprint that communicates the game's vision and details to the whole team. Modern teams prefer concise, wiki-style, frequently updated GDDs; agile teams may also use one-page designs and backlogs.

## 5.2 Typical Contents
1. **Title, high concept** (one or two sentences), **pitch** and **unique selling points (USPs)**
2. **Genre**, **target audience**, **platforms**, rating
3. **Gameplay overview:** core loop, objectives, win/lose conditions, game modes
4. **Mechanics:** controls, player actions, rules, progression, economy
5. **Story and setting:** world, characters, narrative structure
6. **Level design:** level list, layouts, pacing, difficulty
7. **Art direction:** style, concept art, mood boards, colour palette
8. **Audio:** music, sound effects, voice
9. **User interface:** HUD, menus, flowcharts of screens
10. **Technical specifications:** engine, platforms, performance targets, tools
11. **Monetisation** and business model
12. **Production:** schedule, milestones, team, budget, risks

## 5.3 Related Documents
**Concept document / one-pager** (for pitching), **technical design document (TDD)**, **art bible**, level design documents, **pitch deck** for publishers.

---

# 6. Level Design

## 6.1 Purpose
Levels are the spaces where mechanics are played. Good level design **teaches**, **challenges**, **paces** and **guides** players.

## 6.2 Principles
- **Introduce → develop → twist → conclude** a mechanic (the "kishōtenketsu" pattern used in many platformers): teach in a safe space, then combine with hazards.
- **Pacing:** alternate tension and release (combat then exploration), **intensity curves**.
- **Guiding the player:** leading lines, lighting, colour, landmarks, **affordances** (things look like what they do), breadcrumbs, "weenies" (visible distant goals).
- **Flow and navigation:** clear critical path with optional side paths, avoid dead ends without reward, **choke points**, sight lines (in shooters), cover placement.
- **Risk vs reward:** harder optional paths give better rewards.
- **Difficulty progression** across levels; checkpoints and save points.
- **Environmental storytelling:** tell story through the world itself.
- Level types: linear, hub-and-spoke, open world, arenas, procedurally generated (roguelikes).

## 6.3 Process
Concept and goals → paper map / **sketch** → **greybox (blockout)** with simple shapes in the engine to test layout and scale → playtest → art pass (dressing, lighting) → polish and optimisation.

## 6.4 Metrics
Player movement metrics (jump height, run speed) define spacing of platforms and gaps; heatmaps from playtests show deaths and paths.

---

# 7. Storytelling and Narrative Design

## 7.1 Narrative in Games
Games combine **authored (embedded) narrative** (written story, cutscenes) and **emergent narrative** (stories arising from player actions and systems).
- **Ludonarrative harmony/dissonance:** whether gameplay and story support or contradict each other.

## 7.2 Story Structures
- **Three-act structure:** setup, confrontation, resolution.
- **Hero's journey (Campbell/Vogler):** ordinary world, call to adventure, refusal, mentor, crossing the threshold, tests, ordeal, reward, road back, resurrection, return with the elixir.
- **Freytag's pyramid:** exposition, rising action, climax, falling action, dénouement.

## 7.3 Branching and Interactivity
- **Linear** (one path), **branching** (choices lead to different paths/endings; exponential content cost), **foldback/branch-and-bottleneck** (branches reconverge), **open/world-state** narratives, dialogue trees.
- Choices should have meaningful consequences and feedback.

## 7.4 Tools of Narrative Delivery
Cutscenes (cinematic or in-engine), dialogue, **environmental storytelling**, collectibles (logs, notes), quests, characters' barks, UI text. Writing tools: **Twine**, Ink, Yarn Spinner, articy:draft.

## 7.5 Characters and Worldbuilding
Protagonist goals and motivations, character arcs, antagonists, supporting cast, consistent world rules, lore, factions, cultural sensitivity and original IP.

---

# 8. Game Development Life Cycle and Team Roles

## 8.1 Phases
| Phase | Activities |
|-------|-----------|
| **Concept / ideation** | brainstorming, high concept, market research |
| **Pre-production** | GDD, prototypes, vertical slice planning, art style, tech choices, schedule, budget |
| **Production** | build content and features; milestones: **first playable**, **vertical slice** (one polished section that represents the final quality), **alpha** (feature complete), **beta** (content complete, bug fixing) |
| **Post-production / polishing** | optimisation, bug fixing, certification (console **TRC/TCR** requirements, app store review), **gold master** / release candidate |
| **Launch** | release, marketing |
| **Post-launch / live ops** | patches, updates, downloadable content (DLC), community management, events |

Methodologies: **agile/Scrum** (sprints), Kanban, hybrid; avoid "**crunch**" (unsustainable overtime).

## 8.2 Team Roles
| Role | Responsibility |
|------|---------------|
| **Producer / project manager** | schedule, budget, coordination |
| **Game designer** (systems, level, narrative, UX, economy designers) | rules, mechanics, content |
| **Programmers** (gameplay, engine, graphics, AI, network, tools) | implementation |
| **Artists** (concept, 2-D, 3-D modellers, texture, animators, technical artists, VFX, UI) | visuals |
| **Audio** (composer, sound designer, voice actors) | music and sound |
| **QA testers** | find bugs, test compatibility |
| **Writers** | story and dialogue |
| Marketing, community managers, data analysts, localisation | |
| **Creative director / game director** | overall vision |

Small **indie** teams combine roles; large **AAA** studios have hundreds of staff.

---

# 9. Introduction to a Game Engine (Unity)

## 9.1 What a Game Engine Provides
Rendering (2-D/3-D), physics, audio, input, animation, scripting, scene management, asset import, UI, networking, editor tools and **multi-platform builds**. Engines: **Unity** (C#), **Unreal Engine** (C++ and Blueprints visual scripting; high-end 3-D), **Godot** (open source, GDScript/C#), GameMaker, Construct, Defold, Phaser (web).

## 9.2 Unity Concepts
- **Editor windows:** Scene view, Game view, **Hierarchy** (objects in the scene), **Project** (assets), **Inspector** (properties), Console.
- **Scene:** a level or screen. **GameObject:** every entity in a scene. **Components** add behaviour to GameObjects (**Transform** is always present: position, rotation, scale; Mesh Renderer, Sprite Renderer, **Rigidbody**, **Collider**, AudioSource, Camera, Light, scripts). This is **component-based architecture** (composition over inheritance).
- **Prefab:** a reusable GameObject template (enemies, bullets); changes propagate to instances.
- **Scripts (C#, MonoBehaviour)** with lifecycle methods.
- **Physics:** Rigidbody (dynamic objects), colliders (box, sphere, capsule, mesh), triggers (`isTrigger`), layers; 2-D physics uses Rigidbody2D and Collider2D.
- **Input:** Input Manager or the new Input System; touch input for mobile.
- **UI:** Canvas, TextMeshPro, buttons; **Animator** with animation state machines; **Cinemachine** cameras; **ScriptableObjects** for data.
- Build for Android, iOS, PC, consoles, WebGL.

## 9.3 Example Script
```csharp
using UnityEngine;

public class PlayerController : MonoBehaviour
{
    public float speed = 5f;
    public float jumpForce = 6f;
    private Rigidbody rb;
    private bool grounded;

    void Start() { rb = GetComponent<Rigidbody>(); }

    void Update()   // read input every frame
    {
        float h = Input.GetAxis("Horizontal");
        transform.Translate(Vector3.right * h * speed * Time.deltaTime);
        if (Input.GetButtonDown("Jump") && grounded)
            rb.AddForce(Vector3.up * jumpForce, ForceMode.Impulse);
    }

    void OnCollisionEnter(Collision c) { if (c.gameObject.CompareTag("Ground")) grounded = true; }
    void OnCollisionExit(Collision c)  { if (c.gameObject.CompareTag("Ground")) grounded = false; }
}
```
- `Time.deltaTime` makes movement **frame-rate independent** (units per second, not per frame).
- `Instantiate(prefab, position, rotation)` spawns objects; `Destroy(obj)` removes them; **object pooling** reuses objects to avoid garbage-collection spikes.

---

# 10. The Game Loop

## 10.1 Concept
Every game runs a continuous loop:
```
while (running) {
    processInput();
    update(deltaTime);   // game logic, AI, physics
    render();            // draw the frame
}
```
At 60 FPS each frame has **16.67 ms** (1000/60); at 30 FPS, 33.3 ms.

## 10.2 Timing Approaches
- **Variable time step:** update with the elapsed **delta time**; simple but physics can be unstable.
- **Fixed time step:** update logic/physics at a fixed rate (e.g. 50 Hz) using an **accumulator**; render as fast as possible and **interpolate** between states. Deterministic and stable.
- **Frame rate cap / VSync:** synchronise with the display refresh to avoid **screen tearing**.

## 10.3 Unity's Loop
- `Awake()` → `OnEnable()` → `Start()` (initialisation).
- **`FixedUpdate()`** (fixed physics step, default 0.02 s = 50 Hz) → physics simulation → collision callbacks (OnCollisionEnter, OnTriggerEnter).
- **`Update()`** (once per frame: input and most logic) → **`LateUpdate()`** (after all Updates; camera follow).
- Rendering, then `OnGUI`, `OnDisable`, `OnDestroy`.
- **Coroutines** (`yield return new WaitForSeconds(1)`) spread work over frames.

## 10.4 Related Concepts
Game states (menu, playing, paused, game over) via a **state machine**; entity update order; **performance profiling** (CPU and GPU bound), draw calls, batching, level of detail (LOD), occlusion culling; deterministic loops for multiplayer (lockstep, client prediction, server reconciliation).

---

# 11. Asset Pipeline

## 11.1 What It Is
The workflow that takes art, audio and other content from creation tools into the engine in an optimised, consistent form.

## 11.2 Asset Types and Tools
| Asset | Tools | Engine formats/notes |
|-------|-------|---------------------|
| 2-D sprites, UI | Photoshop, Krita, Aseprite (pixel art) | PNG, **sprite sheets / atlases** |
| 3-D models | **Blender**, Maya, 3ds Max, ZBrush | **FBX**, OBJ, glTF; polygon budgets |
| Textures and materials | Substance Painter, Photoshop | albedo, normal, roughness, metallic maps (**PBR**) |
| Animation | Blender, Maya, Spine, motion capture | rigs, skeletons, animation clips |
| Audio | Audacity, Reaper, FMOD, Wwise | WAV source, compressed OGG/AAC/MP3 at build |
| Levels | engine editors, Tiled (2-D tile maps) | |

## 11.3 Pipeline Steps
Concept → create source asset → export in agreed format and **naming conventions** → import into the engine with **import settings** (texture compression, mipmaps, audio compression, model scale and units) → integrate (prefabs, materials) → test in game → iterate.
- **Version control** for code and assets: **Git with LFS** (large file storage), **Perforce** (common in big studios), Plastic SCM/Unity Version Control.
- Optimisation for mobile: texture compression (ASTC, ETC2), atlases to reduce **draw calls**, low polygon counts, LODs, audio streaming vs in-memory, **Addressables/asset bundles** for downloadable content.
- Automation: build scripts, CI (Unity Cloud Build, Jenkins), asset validation tools.

## 11.4 Legal and Originality
Use original or properly licensed assets (Creative Commons, Unity Asset Store licences); keep attribution records; avoid copying protected characters, music or art.

---

# 12. Prototyping, Playtesting and Iteration

## 12.1 Prototyping
- Build fast, cheap versions to **test ideas** before full production ("find the fun").
- **Paper prototypes** (cards, dice, sketches) for rules and systems; **digital prototypes** with placeholder art (greyboxing); **vertical slice** for a polished representative section.
- Each prototype answers specific questions (Is the core mechanic fun? Is the control scheme usable?).
- **Game jams** (e.g. Global Game Jam, 48 hours) train rapid prototyping.

## 12.2 Playtesting
- **Purpose:** check fun, clarity, difficulty, usability and bugs with real players.
- Types: **internal/self testing**, **friends and family**, **target-audience** tests, **focus groups**, **closed/open beta**, **A/B testing** (live games), **usability testing**, QA testing (bugs).
- Methods: **observe silently** (don't explain the game), **think-aloud protocol**, surveys and interviews afterwards, **telemetry/analytics** (completion rates, deaths, time per level, heatmaps), recording sessions.
- Separate **playtesting** (experience) from **QA** (defects).

## 12.3 Iterative Design
**Prototype → playtest → evaluate → refine** repeatedly ("iterate, iterate, iterate"). Prioritise feedback, kill features that don't work, polish what does. Track issues in a bug tracker (Jira, Trello) with severity and priority.

---

# 13. Monetisation and Publishing

## 13.1 Business Models
| Model | Description |
|-------|-------------|
| **Premium (pay to play)** | one-time purchase |
| **Free-to-play (F2P) + in-app purchases (IAP)** | cosmetics, currency, boosts; a small share of players (**"whales"**) produce most revenue |
| **Advertising** | rewarded videos, interstitials, banners (common in hyper-casual mobile games) |
| **Subscription** | monthly fee (MMOs, Xbox Game Pass, Apple Arcade) |
| **Battle pass / season pass** | tiered rewards over a season |
| **DLC and expansions** | paid additional content |
| **Freemium / demo** | free part, pay to unlock full game |
| Crowdfunding, sponsorship, merchandise | |

- Ethical concerns: **loot boxes** (gambling-like, regulated in some countries), pay-to-win, dark patterns, targeting children; prefer fair, transparent monetisation.

## 13.2 Key Metrics
**DAU/MAU** (daily/monthly active users; DAU/MAU = stickiness), **retention** (D1, D7, D30), **ARPU** (average revenue per user), **ARPPU** (per paying user), **conversion rate**, **LTV** (lifetime value), **CPI** (cost per install), **churn**. A game is profitable when LTV > CPI.
- Example: 10,000 DAU, 2% pay, average spend 5 per payer per day → revenue 1,000/day → ARPDAU = **0.10**.

## 13.3 Publishing
- **Self-publishing** (indie) vs **publisher** (funding, marketing, distribution in exchange for revenue share).
- Distribution: **Google Play**, **Apple App Store**, **Steam**, Epic Games Store, itch.io, console stores (PlayStation Store, Xbox, Nintendo eShop; require developer programmes and **certification**).
- Store fees: typically **30%** (15% for small developers/subscriptions on mobile stores).
- Launch steps: store page (icon, screenshots, trailer, description), **ASO** (app store optimisation), age ratings (IARC, ESRB, PEGI), privacy policy, localisation, soft launch in test markets, marketing (social media, influencers, press kits, trailers, community on Discord), post-launch updates and live operations.
- Legal: intellectual property and trademarks, licences, contracts, data protection (GDPR, COPPA for children), platform terms.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| Early milestones | Tennis for Two 1958, Spacewar! 1962, Pong 1972 |
| 1983 | video game crash |
| MDA | mechanics → dynamics → aesthetics |
| 8 kinds of fun | sensation, fantasy, narrative, challenge, fellowship, discovery, expression, submission |
| Schell's tetrad | mechanics, story, aesthetics, technology |
| Bartle types | achievers, explorers, socialisers, killers |
| Flow | challenge matches skill |
| Positive / negative feedback | snowball / catch-up |
| GDD | living design blueprint |
| Greybox | blockout level with simple shapes |
| Hero's journey | Campbell's monomyth |
| Milestones | first playable, vertical slice, alpha, beta, gold |
| Unity building blocks | GameObject + components; prefabs |
| Transform | position, rotation, scale |
| Time.deltaTime | frame-rate-independent movement |
| Update vs FixedUpdate | per frame vs fixed physics step (0.02 s) |
| LateUpdate | camera follow |
| 60 FPS | 16.67 ms per frame |
| Game loop | input → update → render |
| Asset formats | PNG sprites, FBX/glTF models, PBR textures |
| Version control | Git LFS, Perforce |
| Prototype types | paper, digital, vertical slice |
| Playtesting | observe, think-aloud, telemetry |
| F2P | in-app purchases, ads |
| Retention | D1, D7, D30 |
| Profitability | LTV > CPI |
| Store fee | typically 30% |
