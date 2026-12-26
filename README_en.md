[简体中文](README.md)

RabiRoute Agent `0.14.15` supports DSH `0.4.0-alpha.1`. Tool permission timeouts block execution by default and record an unconfirmed check. Only explicit `allowOnToolCheckTimeout: true` retains the 0.14.11 timeout behavior.

Ordinary requests require Manager `health.live=true` and a `healthy` or `degraded` state. `requiredReady` describes declared capability readiness. Each endpoint checks the capabilities needed for its operation.

## Computer handoff in chat

When an Agent asks you to check a screen, sign in, or confirm a step manually, it can include a computer card in the current reply. Click Remote control to locate that computer in WebGUI and start the connection there. If the browser and the DSH Host run on different computers, set the plugin's `webGuiOrigin` to a WebGUI origin the browser can access.

## Manager image results

The existing three tools read the response's `x-rabiroute-media` declaration. Outer projected `media[]` uses the same source declaration. Declarations use JSON Pointer, for example `[{"path":"/data/capture","type":"image"}]`, selecting an object with `mimeType` and canonical Base64 `data`. Ordinary business JSON keeps its existing text output.

Images enter model content through the public DSH attachment service, which decodes and validates their format and dimensions. `media[].status=prepared` records a prepared attachment. The host sends the model request. Missing attachments or storage failures produce `unavailable` while preserving the original business outcome and uncertainty. Text contains valid declared images' metadata. Invalid declarations preserve the original business fields and report `mediaErrors`. Code Mode uses the host's existing image-result handling.
After the host resizes a whole capture, `source.imageView.width/height` records the image dimensions presented to the model. Use these dimensions for input, static annotation and initial tracking boxes, and return the complete `source` unchanged. The original `source.width/height`, `frameId`, `imageItemId` and `bounds` retain cached capture identity. Media summaries and compact bodies receive matching source metadata, image dimensions and composed transforms. When public model-preview APIs are available, the plugin reuses the current route’s `imageRequestTarget` and `readImageRequest` to obtain the actual request dimensions. Earlier hosts use the saved attachment dimensions. The original attachment reference remains available to official message rendering and caching. The official host owns model image capability and projection for explicitly text-only models. Attachment preparation remains available. Coordinate operations require a desktop resource supporting `imageViewVersion=1`.

Only input and annotation coordinates that depend on a resized image check the receiver’s computer operation contract. A legacy receiver without an explicit `source.imageView` declaration returns a format error for the current dispatch, with guidance to capture again or update the receiver. Query existing receipts using their original IDs. Contracts are cached by receiver identity and `apiTransport.metadataRevision`, and read again when revision information is absent. Ordinary text, keys, equal-size views and recovery retain their existing call flow. Format detection uses an exact generated copy of the same Rabi Agent SDK module, with its MIT license included.

## Rabi source metadata on official messages (0.13.58)

The plugin uses the official `uiConversation.userText` and `conversation.user.text.node` extension points only for validated source and reply metadata. It does not replace user-message nodes or rows. Ordinary text, Rabi bodies, images/files, timestamps and Copy remain official; Copy still receives the complete original text. Submission echoes, pending, durable and steering messages share the official presentation.

Agent sources retain locate/original-message controls. Plan and system metadata describes its own subject without folding or redrawing the body. Unrecognized envelopes retain the normal original-text path.

## Runtime version (0.13.58)

Runtime status and package versions agree. Installation verification still checks the fixed Git source and loaded files; lightweight discovery and plan-read backoff are unchanged.

## Lightweight tool discovery (0.13.54)

The main Agent and Rabi assistant list categories, search by keyword with a cursor, and inspect one operation input before calling it. They read result and full schemas on demand, and consult legacy help only after an explicit discovery-endpoint 404. The existing three generic tools retain all public paths and business headers; this guidance adds no scheduler or permission change.

## Plain Session isolation (0.13.53)

The byline and the brighter bubble belong to the DS Bot surface alone. The same Session opened from the plain list looks exactly as it did before.

## User bubble contrast (0.13.52)

Bubbles mix 16% white into `bg-layer-3`, so they stand clearly apart from the page in the dark theme.

## User bubble width and tone (0.13.51)

The user row is now bounded by the chat column, so a long message no longer slides under the detail panel on the right, and its bubbles use a brighter surface so they read apart from the Bot's. Plain DSH Sessions are unaffected.

## User message byline (0.13.50)

Ordinary user messages drawn here take their byline from DS Bot: the signed-in account's picture and name, or DSH's own mark under "User" when nobody is signed in. DS Bot answers only for its own conversations, so plain DSH Sessions look exactly as before.

## Background plan reads (0.13.49)

Failed background reads share the configured retry interval per target. A thousand queued resources share one failed read. Manual actions recheck immediately, and queued resources and original transactions remain available.

## Message display (0.13.48)

Rabi message cards use the host copy action. Original message timestamps remain in the message data.

## Local connection receipts (0.13.47)

Local direct receipts omit identities that were not queried. Tool output schemas include the direct marker, Hook diagnostics and Manager rejection codes, allowing DS Bot to read Rabi personas. Failures and timeouts retain their actual outcomes without extra identity probes or replay. Update the adapter and restart DSH to apply this fix.

## DSH tool executor

The assistant and message-processing presets explicitly mount `@deepseek-ai/dsh-tool-registry-native` on DSH 0.3.0-rc.4. Catalog restrictions and final execution guards remain active. Custom compositions of `assistant-mode` or `message-mode` must also mount that registry in the same preset scope.

## Native DSH hooks (0.13.29)

Since 0.13.42, `hook-result.timings` records fixed operation paths, relative start times, durations and failure flags for `dsh-performance-statistics >=0.1.10`. No request or response content is copied. Older Managers still provide connection and request readings without fabricated server steps.

Connections first read the discovered Host's adjacent `manager-endpoint.json` hint and verify generation, instance and readiness through live `/meta`. Stale hints fall back to official Host status discovery before business dispatch. Mutation identity fencing and post-write verification remain mandatory; unverified addresses are not reused and uncertain requests are not replayed.

`agentHooksEnabled` defaults to true. The plugin listens directly to DSH session entry, prompt submission, tool pre/post execution and turn stopping. Configure automation rules in RabiRoute under Persona → Automation → Agent Hook. It does not read Codex configuration or start another Agent. DSH applies Manager context, tool rejection and turn continuation decisions; continuation is limited to once per turn and retains host permissions.

Durable `plugin:dsh-rabiroute-agent/hook-invoked` and `hook-result` records feed `dsh-hook-insights` 0.2.0. Records contain stage, correlation identity, duration, HTTP status and outcome, with no raw prompt, arguments or output. Failed, uncertain and cancelled requests retain their actual outcomes without automatically replaying writes. Restart DSH and refresh after installation; only new turns generate records.

### Context snapshots while disconnected

From 0.13.38, hosts can opt in with `rabiAgentHooks.requireBinding(sessionId, roleId, { allowCachedContext: true, prepareContext })`. Every owner of that session must opt in. `prepareContext(signal)` verifies bindings inside the bounded refresh; connectivity failures carry `offlineEligible: true`, while explicit rejection and persona conflicts still stop dependent operations. Other sessions retain live verification. Detect support through `supportsContextCache`. Releasing ownership preserves snapshots for restart; explicit unlink releases with `{ forgetContext: true }`.

Only confirmed, matching SessionStart context creates a full snapshot. Confirmed UserPromptSubmit context may add deltas. Session, persona, working directory and connection configuration isolate entries. Offline ordinary conversation uses a dated historical snapshot; a cold cache uses only existing conversation and never invents persona, memories or plans. Cache never grants tool permission or confirms current business state, delivery or completion. Explicit rejection, conflicts and unlink invalidate snapshots. No Host startup or queued write replay occurs.

`hookContextCacheEnabled` defaults to true and still requires host opt-in. Full snapshots expire after `hookContextCacheMaxAgeMs` (default 86400000); deltas do not extend that lifetime. `hookContextCacheMaxBytes` defaults to 2097152 and `hookContextCacheMaxEntries` to 64; each entry holds at most 256 KiB and eight context segments. `hookContextForegroundMs` defaults to 350 ms and is capped at 600 ms. Conversation continues after that deadline while the original request retains its original timeout, without duplicate dispatch. A tool permission check that exceeds the foreground deadline blocks execution by default and records unconfirmed synchronization; a late decision is not applied retroactively. `hookContextRetryMs` defaults to 15000 for demand-driven refresh on subsequent turns. Late Stop continuation applies only to the still-current, uncancelled turn. Unconfirmed synchronization is reported separately from business success.

When the host requires a live persona binding, `SessionStart` and `UserPromptSubmit` share `requestTimeoutMs`, including binding preparation. The same budget applies to prompt checks in later turns. On a selected companion route, the companion verifies and bounds each request. Cancellation, unlinking, timeout or failed verification stops the turn and preserves the original input. Unbound turns and tool permission checks still use an 800 ms foreground deadline.

Private snapshots default to `$DSH_HOME/plugins/dsh-rabiroute-agent/hook-context-cache.json`; `hookContextCacheFile` selects another private file. Exclude it from shared configuration, plugin packages and Git. Exclusive temporary files and atomic replacement protect writes; corrupt, oversized and linked files provide no recovery context. Additional ignorable `hook-cache-used` and `hook-sync-unconfirmed` diagnostics contain no raw snapshot. The host logs actual model-visible context as ordinary injected messages.

Records use the host-owned session's `append()` with `ignorable: true`, avoiding calls to another module's private `Session` methods when source launch and built plugins coexist. The host must support the `ignorable` append option. Set `DSH_TEST_SOURCE_ROOT` to the harness source root and run `node --test tests/native-hooks-source-session.test.mjs` to verify a source session with built hooks against a fixed receipt snapshot; the test does not call a real Manager.

Hook context and continuation messages use `source.kind: dsh-rabiroute-agent`, replacing the retired V4 `kind: plugin` wrapper. Hook-owned context is excluded from prompt submissions back to Manager. The complete loop test writes JSONL, closes the writer and reopens a reader to verify that message sources, Hook receipts and completed turns survive restoration.

English | [简体中文](README.md)

v0.13.40

Manager rejections retain their cause. Plan recovery reports an unstarted operation only with its explicit `commitState: not_started` acknowledgement. Other server failures retain write uncertainty; neither case is replayed automatically.

Ordinary answers use the optional `proactive-answer.message` Component Factory. Source envelopes retain this plugin's presentation; a missing factory or unmatched text retains the original message fallback.

Rabi assistant sessions mount official DSH automatic compaction, `/compact`, and tool-result pruning. Restart after updating to restore these capabilities in existing sessions. Input and reserved output share the context budget; summaries and replacements use the host's durable events while retaining original history. Rabi continues to own persona, plans, memory, and companion state.

Home-device directories return paged summaries. Start with `/api/agent/xiaomi-home/devices?q=<encoded keywords>&limit=5` or `/resources?kind=climate&limit=5`. Search covers names, descriptions, models, areas and attribute information. Follow `data.nextOffset` with the same filters; a device's `resourcesPath` discovers its entities. Read only the selected `/resources/<resourceId>` state and `/entity-actions?resourceId=...` schema. Explicit `view=detail` remains paginated. Rabi owns these queries; the plugin only injects guidance and does not restrict API access.

## Rabi assistant mode (0.13.19)

Installing the plugin registers `rabi-assistant` in the session picker. Rabi owns persona, memory, plans and messages. The mode provides the three Rabi tools, official web search and fetch, explicit speech and background delegation, and native child discovery, messaging and interruption. Exploration and multi-step execution use complete background work packages. Bounded reads of known objects can run directly.

### Background delegation and speech (0.14.4)

The assistant preset loads `@deepseek-ai/dsh-tool-subagent-control` in its own scope before applying its tool restriction. The Web root tool catalog can omit these controls.

For a direct user message, the assistant can make quick lookups and uses `rabiroute_assistant_say` to reply in the original chat. At most one unified or web search can run before that reply. Work starts after a brief acknowledgment. Further updates cover results that change the next step, blockers that need the user's help, and completion. Tool calls, recoverable retries and individual child notices stay in task details. When a turn stops with only ordinary text, the host prompts once for a visible reply. Intentional silence in roleplay can end the turn with `{ "text": "", "staySilent": true }`.

Scheduled assistant turns run the task and report its outcome, confirmed handoff, or blocker in the original chat. If the turn omitted that reply, it has one speech-only repair step. If there is still no reply, the host emits the ignorable `rabiroute/assistant-schedule-reply` event with `{ turn, text }` and directs the user to the run history. The task’s conditions for sending to external channels still apply.

`rabiroute_assistant_delegate` accepts `description`, `prompt` and optional `name` and `cwd`. It calls `ctx.subagents.startActivation()` with parent delivery, returns the accepted `childId`, `name` and available `messageId`, and calls `concludeTurn()`. DSH owns child execution and returns its result through the parent Inbox. Queued user input continues through the existing loop. Failed admission leaves the turn open. Native `list_agents`, `send_message` and `interrupt_agent` handle discovery, corrections and a selected child's interruption.

The mode's `subagentProvider` defaults to `spawn` and `workerPreset` to `standard`. The provider, preset registry and Host depth setting own execution validation. Work packages include the goal, context, input locations, authority, acceptance criteria, evidence, committed side effects, remaining work and next action. Independent business tasks retain their Rabi thread and formal return path. A thread `create` or `send` with `responsePolicy: required` concludes the turn only after HTTP 200, business success and `delivery.status: accepted`. Unconfirmed outcomes retain their original receipt identity for reconciliation.

Assistant Sessions append an ignorable `rabiroute/assistant-mode` marker with `{ "version": 2 }` on first load after the upgrade. DS Bot streams the first reply to direct user input and displays the final answer from native assistant messages. The same model output can start a Rabi API call. Intermediate tool steps stay in task details, and earlier chat keeps its original presentation. The `rabiroute_assistant_say` tool still supports scheduled results and explicit updates. Upgrade the assistant plugin and DS Bot together. With Rabi support for `input.perform`, the assistant can submit one short shared mouse or keyboard batch directly.

For source validation, set `DSH_SOURCE_ROOT` to the current built DSH checkout and run `npm test`. The test resolver uses that Host's public tools and schema dependencies, or installed peers when the variable is omitted. Run `node --import ./tests/assistant-source-resolve.mjs --test tests/assistant-loop.integration.mjs` for isolated parent/child runtime acceptance.

Select the preset in Rabi's DSH settings. New sessions use it at creation; blank sessions use the official DSH selection API. Started sessions refuse preset changes, requiring an explicitly selected new session. Manager failure does not enable file caches or other tools. Standard sessions remain unaffected.

v0.13.18

A Rabi button appears for workspaces matching a routed persona. Its dialog lists plans bound to existing DSH sessions in that workspace, using WebGUI search and status colors with status/tag/view/sort filters and pagination. Titles are display-only. Opening a bound session loads its associated plan through the session panel; multiple bindings offer a session choice. Discovery scans no plans. Loaded pages are cached for the plugin lifetime; closing cancels the active read but retains one lightweight event subscription. Reopening an unchanged page makes no query. Role-scoped events reconcile changed rows only; inactive pages reconcile on reopening. Server-owned order, counts, and facets remain authoritative. Reconnect reconciles cached state; failures retain rows with an error. Configure `workspacePlanCachePages` (32) and `workspacePlanEventDelayMs` (200) to bound retained pages and coalesce events. Requires Rabi `POST /api/roles/:roleId/plans/query` and the host `sidebar.workspaces.workspace.actions` slot.

Plan labels remain visible before the session title. Bound rows hide at most two leading category prefixes without rewriting names or rename drafts; the original title stays available on hover. Apply the [row extension patch](patches/README.md).

## Plan context (0.9.5)

Official `systemPrompt.context` includes the session's bound plan summaries when user input reaches the model: title, status, current step, progress, and executable `rabiroute_manager_api` detail arguments. Multiple plans keep their own identities. Assembly runs at the same pre-step boundary as the DSH system prompt. Binding, status, or progress changes update the snapshot; compaction reinjects it after removing the retained copy. An unknown binding adds no placeholder. Cache refresh, read time, and title or label changes alone do not trigger a new snapshot. User text is unchanged; the official runtime context appends and logs changed snapshots, and unbinding appends a cleared marker without rewriting earlier request history.

Context assembly shares the sidebar's event-invalidated TTL cache and never waits for Manager or fetches plan bodies. A cold cache supplies no plan summary; an existing summary notes that it may be stale. `planContextEnabled` defaults to true, `planContextMaxPlans` to 16, and `planContextTextLimit` to 300. Rabi remains authoritative; this plugin only adapts DSH context assembly and durable logging.


# dsh-rabiroute-agent

The `rabiHost` service exposes `inspect(signal)` and `start(signal)` for actual local lifecycle status and explicit activation. States are `ready`, `stopped`, `starting`, `not-found` and `unavailable`; launch acceptance does not imply Manager readiness. Discovery checks `hostExecutable`, `DSH_RABI_HOST_EXECUTABLE`, remembered paths, the standard Windows installation and the exact running Host process, without scanning disks. Verified paths are cached only in local `$DSH_HOME/plugins/dsh-rabiroute-agent/host-location.json`; `hostHistoryFile` overrides that location and `hostStatusTimeoutMs` controls status queries (default 3000). Existing Manager requests share this discovery and retain Host/Manager identity checks. Inspection never starts the Host; explicit startup uses official `--command activate` and does not restart, install or replace a running instance.

Concurrent Manager requests from one plugin configuration share an in-flight fallback Host probe. After a discovery failure, `hostDiscoveryRetryMs` controls when to run the Host status command again (default 10000 ms, 0 disables backoff). Requests still check for a newly published endpoint first. Explicit Host inspection always probes immediately.

## Plan resource archiving (0.10.0)

User images and files are archived to a single bound plan automatically. With multiple plans, the Agent explicitly assigns them through a dedicated tool. Changed files are recorded on the selected step, distinguishing tool observations from Agent reports. Background archival survives restart without blocking message submission. See [plan resource archiving](PLAN-RESOURCES_en.md).

Badge refresh merges validated pages immediately and retains known bindings after later failures. Only a complete scan removes missing bindings. The background `planStatusTimeoutMs` budget defaults to 120 seconds; cache HTTP reads still return immediately.

## Session plan-status labels (0.13.18)

Grouped, flat and search rows show persistent labels before the title, including active and archived rows. Root slots `sidebar.session.row.badges` and `sidebar.session.row.title` receive the actual row id without activating sessions. One shared store owns requests and event subscriptions; Rabi owns labels and colors. Apply the bundled host patch and run its interface check before upgrading.

`GET /rabiroute/plan-statuses` returns cached data immediately and refreshes in the background on demand. All sessions share one paginated summary scan, without plan bodies or blocking session navigation and Agent execution. Defaults are `planStatusCacheMs: 60000`, `planStatusTimeoutMs: 15000` and `planStatusMaxPages: 24`. One same-origin `GET /rabiroute/plan-events` stream coalesces Manager plan and status-catalog notifications. Healthy snapshots are not polled. Reconnect calibrates the cache; hidden pages, no subscribers and disposal close the stream. Badges may take a few seconds to appear on first load.

Conflicting bindings display “Multiple plans”. Failed refreshes retain the last complete snapshot with stale information only in the tooltip, preserving text and color during refresh. Labels and palettes come from summary presentation data; the Rabi accent is mixed with the active theme surface. Queries do not filter by view, covering paused and completed statuses. A page-budget failure never publishes a partial result. Persona discovery follows the current Manager route catalog.

## Message processing mode (0.7.0)

The `message-processing` preset adds **消息处理模式** to the session mode picker. It handles incoming messages, Rabi channel/persona delivery, reading and creating Agent sessions, task delegation and progress, and plan creation, queries, updates, deletion, bindings, statuses and feedback.

Only `rabiroute_agent_threads`, `rabiroute_agent_send` and `rabiroute_manager_api` remain available. The preset mounts no shell, direct filesystem/skill, web, subagent or workflow tools. Native presentation and `tools.guard` deny non-Rabi tools, including tools registered later and PTC. Other presets are unaffected. All Rabi APIs, including device, resource and attachment interfaces, remain callable without endpoint, method, business-header or payload filters; Rabi owns authorization and business validation.

Injected guidance keeps messages, plans and follow-up in the persona session and prefers independent sessions for other business work. Reuse the task responsible for the same goal before creating another. Assigned tasks execute and formally report their own work rather than recursively passing on the same goal. Delegation is a preference, never an API restriction: context checks, explicit direct requests and simple authorized API actions can run in the current session, which retains access to every Rabi API.

The message preset exposes only Rabi tools and their guidance. The Rabi assistant additionally mounts the official `web_search` and `web_fetch` tools, reusing existing web service and search provider settings. Neither exposes unrelated tool skill catalogs. Read the currently bound persona's skill metadata and bodies on demand through `/api/roles/<roleId>/skills` and its item endpoint. Loading persona skills never expands tool permissions; ordinary execution sessions retain their own capabilities.

The mode includes API and request-field guidance, current session identity from each prompt assembly, reply/receipt handling, idempotency and ETag rules. It can discover the current persona binding via read-only `/api/codex-hook/sessions/<sessionId>` without local document access. Missing identity, binding or cross-persona capability must never be fabricated. Recent memories support creation and updates; consolidated memories remain read-only under the Manager contract, with corrections recorded as recent memory and consolidation delegated.

Rabi owns messages, sessions and plans. DSH owns the picker and local tool enforcement, which Rabi cannot implement inside the host. No business queue or plan store is added. Manager failure never enables shell/file fallbacks. Rabi persistence, DSH session logging and Host discovery are infrastructure, not model file permissions; existing input and independent lifecycle hooks remain owned by their providers.

After installing a fixed Git revision, copy the installed package's two `presets/message-processing/` YAML files into the actual DSH Home's `.agent-presets/message-processing/`. Inspect an existing preset before changing it; do not overwrite user configuration. The preset references the package export `dsh-rabiroute-agent/message-mode` without copying runtime code. Alternatively append the installed package's `presets/` directory to `agent-presets.config.roots`, preserving existing roots and the default. Official discovery supplies the picker; select the mode for a new session. Sessions with recorded messages cannot switch presets. Missing Rabi tools or missing `tools.guard`, `tools.restrict` or `tools.presentAs` support fail mounting explicitly.

Run `npm test`, then set `DSH_SOURCE_ROOT` to a DSH 0.3.0-rc.4 source checkout and run `node --test tests/message-mode.source-core.integration.mjs` for real tool-runtime scope, denial, Rabi forwarding and disposal checks. Manager receipts in that test are simulated; installation, visible UI and real business delivery require separate acceptance.

## Reply mini player (0.5.0)

The footer speaker reads only the clicked reply body, excluding reasoning, tools and other messages. Empty replies hide the action; replies above 10000 characters are rejected. Generation disables duplicate clicks and displays an indeterminate progress indicator. The current Rabi TTS endpoint does not expose generation percentages.

Completed audio plays in the current browser. If autoplay is blocked, press play again. The 24px-high player provides play/pause, elapsed/total time and a seek slider. Seeking and replay reuse the audio without another synthesis request. Audio remains in page memory and is stopped and released when the message unmounts; it is neither persisted by DSH nor submitted to the Rabi host queue.

The public assistant-actions slot calls same-origin `POST /rabiroute/speech`. The adapter verifies Manager identity and service state and uses Rabi's default provider/model and voice with `play: false` and WAV output. Successful responses contain at most 32 MiB of `audio/wav`; failures contain JSON. Client and server must be updated together: restart DSH after installation and refresh the page. The plugin does not start services, keep separate TTS settings or retry automatically.

`speechTimeoutMs` separately controls generation waiting (default 300000 ms, bounded to 1000–900000); normal tools retain `requestTimeoutMs`. Disconnecting cancels waiting; computation already started by Rabi may continue without host playback. Errors appear beside the icon with a readable tooltip and accessible label.

Rabi owns synthesis and defaults; this plugin owns reply extraction, same-origin audio transport and the DSH mini player. Tests cover duplicate clicks, body isolation, seeking, pause/resume and cleanup. Installation, runtime loading and visual acceptance are reported separately.

## Automatic reply reading

Since 0.13.15, the independent [Speech service enhancement plugin](https://github.com/vb2250158/dsh-speech-service) owns automatic reading preferences, Session observation and playback queues. Same-origin `GET /rabiroute/speech` lists the available TTS models from Rabi. `POST /rabiroute/speech` accepts an optional `model` ID and returns `model-unavailable` if that choice is no longer available. Omitting the ID uses the Rabi default, as manual playback from message actions does. Rabi owns synthesis and voice configuration.

## Official question card (0.6.2)

`ask_user_question` still answers through the official `conversation.composer` card. Options, skip, cancel and drafts are unchanged. This plugin wraps that card at a higher priority only to label free text as "Your own branch" and add a microphone on that field.

Voice input posts to same-origin `POST /rabiroute/speech/asr`. After Manager identity checks, Host transcribes the browser WAV with Rabi's **current default ASR** (the preloaded `faster-whisper/small`, ~0.5 s hot, faster than Qwen3-ASR 0.6B) and writes the text back into the official controlled field. DSH does not store ASR settings, pick a model, start speech services or fake option clicks. Failures are shown as stated; empty transcripts are not submitted. Restart DSH and refresh the page.

The workspace Rabi plans dialog provides Check advancement and Advance settings. Persona-owned workspace rules configure each plan status with its own prompt, trigger condition, action, cooldown, and per-step run limit. Automation is off by default. When enabled, it observes plan and feedback changes and completed sessions, with optional startup and due checks. The check view previews eligible plans and the exact delivery prompt before sending selected items to their original bound DSH sessions in queue mode. Advance all idle sessions reuses the current check and continues page by page, sending at most once per eligible original idle session per pass. Search and dispatch have separate progress bars; an empty batch is disabled and can be checked again. Approval gates, paused or terminal plans, mismatched bindings, and busy sessions are skipped. Rabi persists dispatch receipts to prevent replay of the same change; uncertain outcomes stop automatic retries pending verification.

The settings dialog explains the trigger and dispatch path, initially expands a configurable status, and shows its persona-owned description beside the editable prompt. Rabi combines that description with the rule prompt, plan and step identity, and authorization constraints; the agent rereads the current plan before acting.

## Unified help and send capabilities (0.13.16)

Use `rabiroute_manager_api` with `GET /api/agent/help` for the Manager's current unified help, or `GET /api/agent/send/capabilities` for send capabilities. Ordinary queries are supported, for example `{"method":"GET","path":"/api/agent/help?topic=send"}`; query semantics follow the current Manager contract.

Only GET on these two exact paths is added, not child paths, other Agent APIs or write methods. Existing `validatePath` checks still apply to paths and queries. Dynamic Host discovery, `/meta` identity/readiness validation, authentication and redirect policy are unchanged. Sending still requires dedicated delivery tools; help content grants no additional tool authority. Source implementation is not proof of runtime loading: publish a pinned commit, install through the managed installer, restart, then verify separately.

## Purpose and development boundaries

This plugin adapts DSH tool calls to Rabi; it is not a plan, memory, persona or messaging system inside DSH. Tool availability neither enables automatic Rabi scheduling nor proves that the separate lifecycle Hook is loaded.

Follow Rabi's [shared Agent integration requirements](https://github.com/vb2250158/RabiRoute/blob/main/docs/agent-adapter-standard-requirements_en.md): business behavior and policies that Rabi can implement centrally belong in Rabi, for reuse by DSH, Codex and other Agents. When a Rabi API is missing, extend the shared API first rather than duplicating business rules, state stores or schedulers in DSH.

This plugin owns tool registration, request/result conversion, connection verification and required communication constraints. Native DSH lifecycle adaptation uses this plugin's documented events; Codex retains the separate `rabi-dsh-context` Hook. Rabi decisions cannot widen DSH local permissions. A disconnected Manager cannot deliver context to DSH, so the host adapter owns confirmed snapshots and bounded waiting while Rabi retains business data and rules. Hosts without this enhancement retain live verification.

Each new requirement must identify why Rabi cannot perform it directly, DSH's minimum local responsibility, authoritative business state, the shared cross-Agent contract, behavior without optional enhancements and acceptance evidence. Shared capabilities must not require Codex to reproduce DSH UI or make this plugin's installation a prerequisite for Rabi base session discovery and delivery. Describe tool integration, Hook integration and real business acceptance separately; API names are not DSH-owned business features.

## Chat message presentation

The parser accepts both the current Markdown source and content headings and the older bracketed form. DS Bot can use the Agent source metadata to present a message notice with the body and original delivery available on demand.

The plugin recognizes either leading source heading when chat loads or historical messages render, shows a source row above the body, and offers a "View original message" menu item. Recognition is display-only: session logs, model input, source identity and reply parameters remain unchanged, and the original stays accessible. Source text is a message claim, not authenticated sender evidence; reply JSON must never execute automatically.

Each source kind adds only its metadata: Agent names its sender and offers locate; Plan and System name their own objects. The native client shows the body through its usual text, references and message actions. Unknown or ambiguous formats contribute no extension node.

The parser source is `src/message-envelope.js`, bundled by the browser build; the Host tool entry does not load it. It accepts current/legacy field names and LF/CRLF, preserves the original string and body whitespace, and separates only a valid terminal reply JSON block. Duplicate fields, unknown header fields, fields mixed from another source kind, a half-written source identity, ambiguous reply JSON or conflicting delivery IDs return `null`; callers must display the original. `消息端` has no presentation yet and, like unknown context blocks, receives no business interpretation.

Unsupported or ambiguous formats remain unchanged. Locate sessions by full ID, never by guessed names or by creating replacements. A **DSH** source is matched by full ID in the local catalog and selected in place; **any other adapter** (currently `codex`) is handed to RabiRoute's Agent-thread bridge (`action=open`) to raise that client's window — the local client does not hold the session, so deciding it here would only guess. Unknown targets and Rabi's own rejection reasons are reported as stated. Plan and system rows offer no locate entry point: they name no locatable session, and a control that cannot act reads as a broken link.

Source and validated reply metadata are separate business text nodes. No Rabi node covers the body between them; official text rules retain it. Original-message access and official Copy both retain the complete delivery text.

### Locating an external adapter (0.3.0)

The browser calls the same-origin route `POST /rabiroute/locate-agent` with only `{ agentAdapter, threadId }`. Rabi declares no CORS policy for the DSH origin, so the browser cannot reach the Manager directly and the Host answers for it: it verifies `/meta` identity, calls `POST /api/agent/threads` (`action=open`), and turns Rabi's receipt into the result. Only those two fields travel — no message body and no credentials are proxied.

A `dsh` source does not take this path; it is selected in place from the local session catalog. When `agentAdapter` is outside the adapters Rabi supports, the plugin refuses before sending anything rather than letting Rabi reject it with a vaguer reason. Rabi's own rejection reason travels back verbatim.

Use the public user-text registry for source metadata; do not take over ordinary message rows or duplicate their body, gallery, clock and action implementations. Registration and cleanup follow the owning Cordis effect.

## Rabi plan panel (0.2.0)

When a session is bound to a Rabi **persona**, the right Sidebar gains a "Rabi plan" page: entering that session opens it once, and **Rabi's icon button** beside the session title reopens it later. The panel does not re-draw a plan — it frames **Rabi's own single-plan view** (`#/routes/<route>/plan/<plan id>`); steps, feedback, approvals and attachments are presented and driven entirely by Rabi, and DSH keeps no second copy.

### Entry and closing (0.2.1)

| Behaviour | Rule |
| --- | --- |
| Entry | **Rabi's icon** beside the session title (shipped in this plugin, inlined at 64px, no runtime request). It appears once the session has a Rabi **persona binding**; with no `roleId` (unbound, or Manager unreachable) it stays hidden. |
| Why "a plan exists" is no longer the condition | 0.2.0 gated the entry on availability, which hid it in the normal interval between "the session is bound" and "Rabi has recorded a plan" — exactly when an entry is wanted. The entry now follows the binding; the panel explains an empty state. |
| Auto-open | Only when a plan really is bound, once per session. A bound session with no plan yet does not auto-open, so no empty column appears. |
| Closing and switching | The plugin records each session's panel choice when the user closes, collapses, or switches right-side tabs. Returning to a session does not reopen a plan the user closed. DSH still owns the current layout; the plugin retains only the choice in browser session storage, including across page reloads. |
| Reopening | The icon button calls `sidebarRight.openTab`, the same path auto-open uses. |

**Icon source**: `RabiRoute/assets/rabiroute-icon.png`, downscaled to 64px and inlined into the client bundle (`src/plan-icon.js`, ~4 KB). It is not fetched at runtime: the DSH client has no dependable URL for Rabi's static assets, and a fetch would blink an empty button.

A single bound plan opens directly. Multiple bound plans display a clickable directory retaining each role and route identity. Labels and colors come from Rabi summaries. Only the selected detail page is mounted; switching entries does not repeat binding queries. Reload reads Rabi again.

There is exactly one data path. The browser calls the same-origin read-only route `GET /rabiroute/plan-panel?sessionId=<DSH session id>`; the Host discovers Manager, verifies `/meta` identity, then reads — `GET /api/codex-hook/sessions/<session>` for the bound role, paged reads of that role's **current plan summaries** matched against Rabi's binding criterion (`view=current`, 200 summaries per page, at most 8 pages), and `GET /api/gateways?summary=1` to map the role to a route — before returning the page address. No plan body is read, the full catalog is never pulled (hundreds of plans, hundreds of kilobytes per page), and no state is written. The browser keeps verified panel resolutions by session for this plugin lifetime, without evicting them as other sessions open. After a browser reload it restores plan identities and a credential-free origin from session storage before reconciling in the background. Relevant plan events reconcile only affected sessions. Failures keep the last verified result visible with a stale notice; manual reload forces a read. Credential-bearing URLs are never persisted.

The panel returns a single-plan address or a directory. Missing bindings, plans, routes and unavailable Manager remain explicit. Current summary pagination must complete within its budget; an incomplete scan fails instead of returning a truncated directory.

The plan tab registers under this plugin's own id (`dsh-rabiroute-agent/plan`) as an independent page type and takes over no existing type. It contributes no guide entry either, so the Sidebar behaves exactly as before in sessions that hold no bound plan.

### Cross-repository dependency (Rabi front end must carry the single-plan address)

The single-plan view lives in Rabi's front end: the `ribiwebgui` plan page uses the focus address `/routes/:id/plan/:planId`, reusing the same plan rendering while narrowing what is loaded and shown (no directory, no paging, no memory panels, plan opened by default). On reopening, Rabi Web displays its browser-session snapshot immediately; Manager returns `304` or a changed detail body by view revision. This cache behavior requires both the Rabi Web and Manager updates.

Without that address the panel reports unreachable or not-found rather than degrading into the full catalog page.

Known limits in this version:

- The panel is an iframe, so it still carries Rabi WebGUI's page shell (top bar and navigation); only its content narrows to a single plan.
- The browser must be able to reach Manager. On the same machine that holds: loopback requests need no token, and if Rabi has LAN WebGUI access enabled the page redirects itself to the LAN address with an access token, leaving the panel unaffected (verified). Reached from another machine, the frame points at that machine's own `127.0.0.1` and the panel is unusable; cross-machine access is not handled yet.
- The Electron client loads its UI over `file://`, where the relative same-origin route is unavailable; the panel then reports the unreachable reason.
- Auto-opening happens once per session; after a manual close it does not keep reopening.

## Installation

Use Settings → My Plugins or the official installer with an available pinned commit:

```powershell
pnpm dsh plugin --profile web add --save-exact github:vb2250158/dsh-rabiroute-agent#<commit>
```

Use the actual local DSH Home/profile. The package registers through `dsh.bundle`, without modifying official source. Preserve configuration and lockfiles. Resolve unfinished environment/plugin transactions through managed recovery; never delete journals, overwrite installed caches or substitute local links. Reload through the existing managed entry after active work ends, then verify the loaded version and tool schemas.

## Configuration

In the active profile's `cordis.patch.yml`:

```yaml
- id: rabiroute-agent
  config:
    managerBaseUrl: ""
    hostExecutable: ""
    enforceAgentCommunication: true
    requestTimeoutMs: 60000
```

Keep machine-specific values local, outside shared patches.

- Empty `managerBaseUrl`: discover the complete current address through Host `status --json` for each operation; verify `/meta` health, required capabilities and nonempty generation/instance identities against Host before business dispatch. No stale-address cache or port scan.
- Nonempty `managerBaseUrl`: explicitly select a development/external HTTP(S) origin without path, query, fragment or credentials. Health and identity checks remain mandatory; failure never changes target. Source mode can explicitly configure its current structured READY address.
- `hostExecutable`: optional local Host executable. On Windows, the empty setting derives the conventional installation location from `LOCALAPPDATA`; other platforms require an explicit Host or Manager. Only read-only status is executed, never service start/stop.
- `requestTimeoutMs`: whole-operation budget, default 60 seconds, range 1–120 seconds. Business requests and post-write identity checks share this budget without a separate 12-second cutoff; Host status stays capped at 3 seconds. Cancellation propagates. Timed-out writes remain uncertain and are never replayed automatically.
- `enforceAgentCommunication`: retain dedicated-tool enforcement for formal communication.

Registration does not access Host, so Manager absence does not prevent DSH startup. `active=true` means tools registered, not business health. Clear an explicitly configured old address to select Host mode; explicit targets are never silently ignored.

## Degraded connectivity contract (0.8.0)

Ordinary requests and plan-panel discovery require `/meta` to report `live=true`, `requiredReady=true`, and either `healthy` or `degraded`, with nonempty generation/instance identities matching Host. An unrelated Route failure no longer blocks every tool; Manager endpoints still enforce plan recovery, target Route and Agent availability.

Exact `GET /meta` requires identity validation only and reuses the discovery response, allowing diagnosis while required capabilities are unavailable. Query variants and other paths do not inherit this exemption. Post-write verification checks identity only: health changes do not invalidate an existing success receipt. Identity changes, unverifiable identity, timeouts and 5xx responses remain uncertain and are never replayed automatically. Endpoint allowlists are removed; address, cancellation, redirect and identity protections remain. Rabi validates idempotency and ETag requirements.

## Tool contracts

- `rabiroute_agent_threads`: discover, read, resolve, create, rename, continue and formally reply through Manager. Preserve full task identity and existing bindings; conflicting source IDs are rejected. Legacy `deliverySource` input is normalized at the boundary; Manager receives only `messageSource`. Reply policies and formal reply fields follow the current Manager contract.
- `rabiroute_agent_send`: explicit external sending, preserving `deliveryId`, sender identity and channel receipts. HTTP success is not real channel delivery.
- `rabiroute_manager_api`: all Rabi Manager APIs, including future endpoints, without a plugin endpoint, method, business-header or payload allowlist. Rabi validates authorization, methods, parameters and write preconditions. Same-origin paths, Host identity and no-replay protections remain enforced.

The general tool accepts valid HTTP methods, including `GET/HEAD/OPTIONS/POST/PUT/PATCH/DELETE`. Optional `requestHeadersJson` forwards Rabi HTTP headers after syntax and duplicate checks. Mutations receive the freshly verified lifecycle identity headers automatically. Supply at most one of `bodyJson` (any JSON value), `bodyText` or `bodyBase64`; GET/HEAD cannot carry a body. Binary responses use `{contentType, contentBase64}` inside `body`; text responses use `{text}` and JSON responses retain their existing representation. All response headers are returned. Example:

```json
{
  "method": "PATCH",
  "path": "/api/roles/example-role/plans/example-plan",
  "bodyJson": "{\"currentStep\":\"Updated from verified evidence\"}",
  "requestHeadersJson": "{\"If-Match\":\"\\\"revision-from-get\\\"\",\"Idempotency-Key\":\"stable-operation-id\"}"
}
```

This example is not execution authorization. Read current API documentation, the status catalog, resource and strong ETag before writing.

- Creating plans/recent memories and requesting consolidation require stable keys. Updating plans/recent memories, feedback, consolidation results and versioned status catalogs additionally require strong ETag `If-Match`. Requirements are not imposed indiscriminately on every API; Manager retains business validation.
- Output retains HTTP status, body string, permitted response headers, ETag, identity and `uncertain/error`; rendering includes all fields. Success still requires checking echoed keys, strong ETags, resource identity and authoritative readback. The plugin does not perform semantic acceptance automatically.
- Writes are never automatically replayed. Timeouts, 503s, network failures and post-write identity changes preserve uncertainty and available responses. Keep the original key/body and read back first. After 412, read again, confirm intent, then use a fresh key and ETag.
- Only pre-dispatch discovery failures of GET operations allow one rediscovery. Business GETs are not replayed either: reading recent memory can update `viewedAt`. Use `/meta` for health probes.

## Hook and Codex boundaries

Follow the current Manager contract, rather than copying missing identity/header checks in older Codex clients. `rabi-dsh-context` is a separate lifecycle Hook. This plugin does not duplicate personas, memory or Hook decisions and does not prove SessionStart, permission checks, Stop or real delivery. Check Hook and tool configurations independently; neither path may hide the other's failures.

## Verification and troubleshooting

```powershell
npm test
npm run build
npm pack --dry-run
```

Build synchronizes `src/index.js` and `src/connection.js` to the actual `lib` entry. Tests cover artifact consistency, generation changes, identity rejection, headers, 412/503, non-replay, source conflicts, path isolation and cancellation. Inspect package contents for user configuration, credentials, business data and private identifiers before publishing.

Minimum live acceptance: execute `GET /meta` through the new package's exported tool definition and compare Host identity. After installation/reload, repeat with the session's registered tool. The first check does not replace the second, nor prove writes or Hooks.

For old-version `fetch failed`, compare effective tool configuration with current Host status. A retired port failure does not prove Manager is offline. Never turn today's dynamic port into a new hardcoded default.

## License

MIT

## Automatic voice input (0.7.2)

The question card switch follows live Rabi microphone segmentation, ASR and auto-submit settings. Cancellation, draft edits or navigation stop capture. Recognition success turns the switch off. See [Automatic voice input](AUTO-VOICE.md).

## Skills and host adaptation

[DSH Rabi tools](skills/dsh-rabi-tools/SKILL.md) owns tool mapping and injection diagnostics only. Search, delivery and plans use Rabi shared skills. Packaged skill files are not registered automatically; distribute the skill-catalog.json entries to the host skill directory and verify discovery and reading in a new session.

### Plan binding without Hook persona state

A session with no Hook persona binding is resolved against current plan summaries for the distinct roles returned by Rabi routes. Exact task or secretary session IDs identify the plan. Multiple matches remain a conflict; failed or incomplete reads remain unresolved. This lookup never creates a persona binding.

## Workspace persona skills (0.8.0)

Rabi enhancement registers a cwd-sensitive provider through `skills.registerProvider`. Enabled Agent workspaces come from `/api/gateways` state fields `monitorThreadCwd` or `monitorProjectPath`. Rabi owns bindings and skills. Remote instance configuration absent from this endpoint is not matched.

Exact absolute-path matching normalizes Windows case, separators and extended path prefixes. Child directories do not inherit bindings. Active skills from matching personas are merged and repeated routes deduplicated. Names use `rabi-personaId-skillId` without a hash suffix, with lowercase letters and hyphens replacing punctuation. Skills sharing a normalized name display their descriptions together under one entry. Loading reads every active body by its original persona and skill ID and identifies each source; inactive bodies are omitted. The official catalog, loader and explicit invocation retain their normal session logging.

`workspaceSkillsEnabled` defaults to true. Positive integer `workspaceSkillCacheMs` defaults to 30000. Expiry invalidates the DSH registry; bodies are read on demand. Failed discovery is never cached as an empty catalog. Other providers remain available. Loading rechecks workspace and active status. Disposal aborts requests and clears timers. Resources remain opaque Rabi resources, not local DSH paths.

Run `node --test tests/workspace-skills.test.mjs`. Set `DSH_SOURCE_ROOT` to a built DSH checkout and run `node --test tests/workspace-skills-registry.test.mjs` for registry, catalog, loader, explicit invocation, expiry and disposal coverage.

## Plugin display metadata

The plugin list shows **RabiRoute integration** in English and **RabiRoute 接入** in Chinese, following the DSH interface language. `locale/en.json` and `locale/zh.json` provide the title and description; `icon.svg` supplies self-contained artwork. The package exports and publishes these resources. The icon is adapted from Lucide; see [ICON_LICENSE.txt](ICON_LICENSE.txt).

The icon uses a centered 36 × 36 viewBox to leave more space around the artwork inside the plugin icon frame.

## Rabi assistant web access (0.13.25)

The registered `rabi-assistant` preset provides all three Rabi tools plus official `web_search` and `web_fetch`. Web tools are mounted in the preset scope; each created or resumed agent filters its inherited catalog before the first prompt assembly. Shell, generic files, browser control, generic skills and unrelated tools remain hidden and denied. Bound-persona skills stay available through Rabi. Search can still retrieve public information while Rabi is unavailable, but must never fabricate persona context or send private memories, messages or credentials as queries.

## Desktop-pet movement (0.13.20)

`rabiroute_manager_api` supports `POST /api/desktop-pet/roles/:roleId/motion` and `GET /api/desktop-pet/roles/:roleId/motion/:requestId`. Read the current Rabi `/api/agent/help` for body, Idempotency-Key and completion semantics. Rabi owns motion and animation; acceptance does not prove arrival. Assistant-mode tools remain unchanged; runtime claim/result APIs are excluded.

## Host binding mode

With native Agent Hooks enabled, the plugin provides `rabiAgentHooks.requireBinding(sessionId, roleId)`. A host such as DS Bot verifies the original Rabi session binding before registering its requirement and calls the returned disposer on unlink or unload. This service creates no persona, plan, memory or remote session binding. Registered sessions use the existing SessionStart, UserPromptSubmit, tool and Stop Hook pipeline; connection or identity failures stop the dependent operation. Ordinary sessions retain their existing behavior. The original DSH owner continues to execute the session model, tools and approvals.

Bound sessions discover and verify the current Rabi Manager on each request without a manual reconnect. A stopped Host returns `host_stopped` before dispatch. `rabiAgentHooks.statusOf(sessionId)` exposes the active Hook or last failure code until unlink or unload; it contains no persona body and does not start Rabi.

On rc.2, text uses the public conversation.user.text Factory; earlier Hosts retain their original text projection.

## 0.13.43

Set localAgentUnrestricted to true for local Agents to use the Host-published loopback endpoint without pre/post HTTP identity checks. Remote endpoints retain their checks; uncertain writes are never replayed.

## 0.13.44

Remove an unused peer dependency that prevented fixed GitHub installation.

## 0.13.45

Unrestricted local transport also bypasses extra Rabi tool denials and records the local policy. Remote responses cannot opt themselves into local mode.

## 0.13.46

The `hook-progress` event records endpoint discovery, waiting for response headers and reading the response body. `hook-result.diagnostic` records the actual timeout budget, timeout or cancellation reason, deepest failing stage and any received request ID. These records omit prompts, replies and credentials and do not add duplicate chart durations. Missing historical steps are not reconstructed.

Unrestricted local panel discovery skips `/meta`; local writes no longer parse or attach identity fences. No permission checks, retries or alternate delivery paths are added.

When both Rabi DSH hook plugins support shared dispatch, dsh-rabiroute-agent sends each lifecycle event once. Enrolled Rabi Agent instances and explicit bridge endpoints keep their own transport. Manager tool vetoes and Stop continuation decisions are applied to the same session.

## DSH Hook ownership

With dsh-rabiroute-agent 0.14.10 active, one native Hook handles SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, AssistantProgress and Stop. The companion supplies the selected connection and handles events only when the native owner is unavailable. A later step confirms public progress. Delivery runs in the background and never includes reasoning. Stop carries the final reply. Both modes use the persistent session ID. The native plugin also registers DSH prompt hooks for cached plans, plan resources and running sessions. These keep their own settings and do not issue a second lifecycle request.
