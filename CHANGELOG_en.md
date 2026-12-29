## 0.14.19 (2026-12-29)

- Admit DSH 0.4.1-alpha.1, Cordis 4.3.1-alpha.1 and Schemastery 3.21.1-alpha.1 while retaining earlier version ranges.

## 0.14.18 (2026-12-26)

- Support DSH 0.4.0-rc.1, Cordis 4.3.0 and Schemastery 3.21.0.

## 0.14.17 (2026-12-26)

- Support DSH 0.4.0-alpha.2, Cordis 4.2.2-alpha.4 and Schemastery 3.20.2-alpha.4.

## 0.14.16 (2026-12-26)

- Required live binding checks for session start and prompt submission share `requestTimeoutMs`. The companion enforces its per-request deadlines. Cancellation or unlinking ends the wait.

## 0.14.15 (2026-12-23)

- The plugin manifest now accepts Cordis 4.2.2-alpha.3, Schemastery 3.20.2-alpha.3. Previous version ranges remain in the manifest.

## 0.14.14 (2026-12-23)

- The plugin manifest now accepts DSH 0.4.0-alpha.1, Cordis 4.2.2-alpha.1, Schemastery 3.20.2-alpha.1. Previous version ranges remain in the manifest.

## 0.14.13 (2026-12-19)

- Support DSH 0.3.0-rc.4, Cordis 4.2.1 and Schemastery 3.20.1. Permission checks still block tools by default on timeout.

## 0.14.12 (2026-12-17)

- Support DSH 0.3.0-rc.3. Tool permission timeouts block execution by default and record an unconfirmed check. Only explicit `allowOnToolCheckTimeout: true` retains the 0.14.11 timeout behavior.

﻿## 0.14.11 (2026-12-16)

- A tool permission check that exceeds the foreground deadline now lets the tool proceed and records unconfirmed synchronization instead of blocking execution; a late decision is not applied retroactively.

## 0.14.10 (2026-12-15)

- Route all six lifecycle events through the native Hook. Restore background progress delivery on the default connection and prevent duplicate delivery when both plugins are active.

## 0.14.9 (2026-12-15)

- Inject the running Agent sessions from Rabi's cache with computer, adapter, state and active task; bounded by `maxInjectedSessions`. An unready or failed cache injects nothing and never triggers a scan.
- Deduplicate Rabi Hook contexts by content so the same context is not appended again in one session; drop the standalone thread-discovery hint already covered by the tool description.
- Slim the global Agent contract: device, desktop-pet, connection and write details move to the on-demand `dsh-rabi-tools` skill; add the search order that checks Rabi before web search for internal memory and sessions.
- Keep the computer handoff instructions in the contract and keep the native Hook foreground budget consistent with 0.14.8.

## 0.14.8 (2026-12-14)

- The first session and prompt checks share an 800 ms foreground deadline. Slow Stop and post-tool requests keep their original receipts. A pending permission check cannot execute a tool after timeout.

## 0.14.7 (2026-12-07)

- Show the target computer and its WebGUI remote-control entry in the current reply when handing off a manual step.

## 0.14.6 (2026-12-07)

- Verify native tool scope, delegation, and interrupted recovery against DSH 0.2.3-alpha.4 with the separate Session Store and persisted Session data service.

## 0.14.5 (2026-12-06)

- Expose available Rabi read-aloud models and accept an explicit model for automatic playback. Requests without a model continue to use the Rabi default.

## 0.14.4 (2026-11-30)

- The assistant and message-processing presets use their own native tool registry on DSH 0.2.3-alpha.3. Preserve scoped tools, execution guards and direct replies.

## 0.14.3 (2026-11-25)

- Show the native assistant stream in DS Bot when the user sends a direct message. The model can continue with tool calls in the same response. Preserve historical rendering, scheduled replies and explicit speech.

## 0.14.2 (2026-11-24)

- Give scheduled assistant turns one speech-only attempt to report their outcome. Preserve external notification conditions and emit a visible status when there is no result.

- Recognize current Markdown deliveries alongside historical messages, retaining the source, body and original text.

- Share Host discovery across concurrent requests with the same configuration. Configured or enrolled Hook instances retain their transport and session decisions. Uncertain outcomes retain the original receipt.

## 0.14.1 (2026-11-13)

- Register native subagent controls within the assistant preset so the full Web creation entry exposes all ten tools.
- Declare the control-plugin peer and verify preset creation and recovery with no root-level control tools.

## 0.14.0 (2026-11-13)

- Reuse shared SDK coordinate-format detection and check the actual receiver contract only for resized-image coordinate writes, retaining existing receipt state.
- Leave model image capability and explicit text-only projection to the official host and prepare attachments through its public service.
- Carry actual host-normalized and model-preview dimensions in `source.imageView`, compact bodies and composed transforms while preserving cached capture identity and official attachment references.
- Preserve complete display, region and coordinate source objects in image attachment summaries while retaining string sources.
- Convert explicitly declared Manager image results into DSH attachments and image content using the host's format, dimension and batch limits.
- Report image preparation failures separately while retaining the business receipt, version conditions and uncertainty.

- Dispatch ordinary requests for a live Manager with a valid health state and let each endpoint report its capability dependencies. Verify the shared SDK consistently across Git and Windows newlines.

- Delegate assistant work through managed DSH background subagents, conclude after acceptance and continue the parent task when results arrive.
- Enable native child discovery, corrections and interruption. Confirmed Rabi thread delegation with a formal return path also yields the turn.
- Add explicit speech and a durable activation cutoff. DS Bot displays complete successful speech while preserving earlier replies. Requires the matching DS Bot update.

## 0.13.58 (2026-11-11)

- Remove complete user-message/node replacements; add Rabi source metadata through official text extension points.
- Preserve official ordinary/Rabi bodies, attachments, timestamps, references and Copy, while retaining source menu and locate controls.
- Keep reply metadata separate without redrawing or folding plan/system bodies. Durable logs and model inputs are unchanged.

## 0.13.57 (2026-11-10)

- Retain the three HTTP tools, lightweight discovery and plan-read backoff from 0.13.55. The optional six-tool SDK surface from 0.13.56 is excluded from this release and remains recoverable in Git history.
- Use one message-row entry for submission echoes, Host-pending input and durable messages, retaining the same Bot byline, bubble and attachments throughout admission.
- Preserve ordinary Session colors, source envelopes and Host deduplication; display local image previews through the same authorized gallery.

## 0.13.56 (2026-11-10)

- Register six unified operation tools using the pinned Rabi SDK, canonical schemas, and original stream-session owner; retain the three legacy generic tools.
- Adapt explicit raw text, byte and SSE consumption plus the upstream WebSocket channel, retaining identity checks, cancellation and uncertain-write non-replay; assistant and message modes expose the same nine-tool set.
- Ship a traceable ESM artifact and all licenses without another checkout or credential dependency.

## 0.13.55 (2026-11-10)

- Align the runtime status version with the package version while retaining lightweight discovery, plan-read backoff and the existing UI from 0.13.54. Installed-source checks remain separate from the displayed version.

## 0.13.54 (2026-11-10)

- Main and assistant Agents share lightweight tool discovery: list categories, search a page of at most 10 operations, then read one input schema; retrieve result and full contracts on demand. Read legacy help only after an explicit discovery-endpoint 404.
- Preserve public paths, headers and request bodies, per-plan background-read backoff, and the current conversation UI.

## 0.13.53 (2026-11-10)

- The lifted user bubble applies only inside the DS Bot surface; a plain DSH Session keeps its original surface layer, and neither byline nor tone follows it there.

## 0.13.52 (2026-11-10)

- User bubbles lift one more step (16% white through `color-mix`) so they read clearly against a dark page.

## 0.13.51 (2026-11-10)

- Ordinary user messages: the row is bounded by the chat column (`maxWidth: 100%`, `box-sizing: border-box`) and bubbles cap at `maxWidth: 100%`, so long text no longer runs under the detail panel.
- Bubbles move from `bg-layer-2` to `bg-layer-3`, keeping them distinct from the Bot's.

## 0.13.50 (2026-11-10)

- Ordinary user messages take their byline from DS Bot: the signed-in account's picture and name, falling back to DSH's mark and "User" when signed out. Plain DSH Sessions are untouched.
- Cover picture present, loading, failed load, signed-out and blank-name cases.

# Changelog

## 0.13.49 (2026-11-10)

- Share failed background plan-read retries by role and plan, and read attachment contents after the plan becomes available. Manual selection and change recording recheck immediately.
- Cover 1000 failed resources for one target, independent targets, automatic and manual recovery, fresh ETags and item-level failure isolation.

## 0.13.48 (2026-11-10)

- Reuse the host copy action for Rabi messages, removing duplicate buttons and per-message dates while retaining original messages and timestamps.
- Update English and Chinese message-card copy and regression assertions with the display change.

## 0.13.47 (2026-10-30)

- Fix undefined identity fields in local direct receipts that made DSH reject tool output and prevented DS Bot from connecting to Rabi.
- Declare local direct markers, Hook diagnostics and Manager rejection codes in tool output schemas. Preserve success, failure and timeout outcomes without extra requests or replay.

## 0.13.46 (2026-10-29)

- Record live hook connection progress and explicit timeout, cancellation and failure stages for the performance view, preserving exclusive timing and omitting content and credentials.
- Remove remaining identity preflights and fences from unrestricted local panel discovery and writes, without adding permission checks, retries or alternate delivery paths.

## 0.13.42 (2026-10-28)

- Record hook connection discovery, pre/post-request identity checks, API requests and reported server substeps for the performance view, without copying prompts, tool arguments, replies or credentials.
- Verify the Host-published dynamic endpoint hint against live Manager identity before use. Valid hints avoid spawning the Host query process per request; stale hints fall back to official discovery before any business write. Post-write identity checks and uncertain-write replay restrictions remain in force.
- Cover current/stale hints, nested timing, failures, cancellation, older servers and durable Session records.

## 0.13.41 (2026-10-24)

- Compose both Rabi presets with the rc.3 native executor instead of the removed tools.presentAs API; retain scoped tool restrictions and final execution guards.


## 0.13.40 (2026-10-20)

- Checkpoint changed archive failure descriptions together at the end of each retry pass. Unchanged failures no longer rewrite the queue, reducing background disk and memory work during initial loading.
- Reconcile uncertain attachment transactions using their saved digest without rereading attachments. Persist each outgoing transaction and idempotency key before sending, retain unconfirmed resources and prevent automatic replay.
- Load the JSONL persistence plugin through its current named exports in real DSH loop tests.

## 0.13.39 (2026-10-19)

- Render images through conversation.images.content with the Host-authorized loadImage capability; retain the legacy gallery callback.

- Use the public conversation.user.text Factory on rc.2 while retaining legacy Host projection; preserve message text, references and skills without calling a removed export.

## 0.13.38 (Unreleased)

- Add explicit host opt-in for confirmed Hook snapshots isolated by session, persona, workspace and connection. Offline ordinary conversation continues; a cold cache invents no persona data.
- Bound foreground binding, context and Stop waits, coalesce refreshes and retain real write uncertainty without replay. Tool permission and business receipts still require live confirmation; explicit rejection, cancellation and unlink remain enforced.
- Bound private snapshots by lifetime, count and bytes, persist atomically across restarts, and expose cached/offline/unconfirmed synchronization status.

## 0.13.37 (2026-10-18)

- Expose local Rabi Host discovery, status and explicit startup. A verified Host executable is remembered in machine-local adapter data; discovery checks configuration, history, the standard installation and the exact running Host, without scanning disks.
- Activate through the official Host command without restarting an existing instance. Report launch acceptance separately from Manager readiness. Plugin activation starts no processes or Manager calls; stopped and undiscovered installations have structured states.

## 0.13.36 - 2026-10-18

- Expose Hook progress for bound sessions and retain typed failure causes. Report a stopped Rabi Host before dispatch, without automatic replay.

## 0.13.35 (2026-10-18)

- Retain the Manager rejection cause so context read timeouts remain visible.
- Treat plan recovery rejection as unstarted only when its exact acknowledgement confirms this; retain identity checks and no replay for other failures.

## 0.13.34 (2026-10-18)

- Fix ordinary requests and native Hooks aborting at a hidden 12-second cutoff. Requests share the configured operation budget, now 60 seconds by default. Preserve cancellation, identity checks and uncertain writes without automatic replay.

## 0.13.32 (2026-10-17)

- Expose host-owned Rabi persona binding requirements. Native Hooks remain the single owner of persona, memory, plan, role-skill, tool and Stop integration.
- Required sessions stop on connection errors, changed bindings or unload cancellation. An explicit retry repeats failed SessionStart initialization without fabricating context.

## 0.13.31 (2026-10-13)

- Delegate ordinary answers to the optional proactive-answer.message Component Factory while retaining Rabi source envelopes and the original fallback.

## 0.13.30 (2026-10-12)

- Mount official session compaction in Rabi assistant mode, enabling pressure/overflow recovery, `/compact`, and tool-result pruning.
- Existing assistant sessions retain their identity and business bindings across update/restart, without expanding model tool permissions.
- Add production-loop/preset regression coverage for compaction before the first model request, retained original history, and sibling-session isolation.

## 0.13.29 (2026-10-11)

- Fix native Hook context retaining the retired `kind: plugin` wrapper, causing V4 persistence rejection and subsequent turn failures.
- Use the producer-owned `dsh-rabiroute-agent` source and exclude its context from prompt submissions to Manager.
- Validate context sources across lifecycle stages; extend the complete loop test with JSONL persistence, writer close and a fresh reader.

## 0.13.28 (2026-10-11)

- Fix native Hook records failing every turn with `Receiver must be an instance of class Session` under source-launched DSH.
- Append through the host-owned session while preserving record names, ignorable markers and privacy restrictions.
- Add a mixed source-session/built-plugin regression test and fixed receipt snapshot; retain full tool-loop coverage.

## 0.13.27 (2026-10-11)

- Connect native DSH lifecycle hooks to the existing RabiRoute persona automation rules.
- Persist invocation/result records for DSH hook statistics, including failed and uncertain outcomes.
- Use the owning session identity and final response, apply Manager tool denial and bounded continuation, and cancel/drain requests on unload.

## 0.13.26 (2026-10-11)

- Guide home-device discovery through keyword/type filtering and small summary pages before reading one device or entity's state and actions.
- Explain continuation, explicit detail and narrowing truncated reads instead of loading all properties and action schemas into model context.
- Rabi owns directory queries; existing tool permissions, persona skills and web tools retain their configuration.

## 0.13.25 (2026-10-11)

- Retain official `web_search` and `web_fetch` in the Rabi assistant, reusing existing search provider settings.
- Filter each created or resumed agent catalog while retaining every Rabi API and persona skills; unrelated tools and generic skill catalogs remain hidden. Message processing stays Rabi-only.
- Verify web execution, lean context, sibling standard sessions and disposal with the real DSH tool runtime.

## 0.13.24 (2026-10-11)

- Prompt guidance prefers independent sessions for work beyond messages and plans while retaining every Rabi API in the current session; assigned tasks execute and formally reply without recursively delegating the same goal.
- Rabi presets expose only Rabi tools and their guidance, loading bound-persona skills through Rabi on demand; real DSH runtime checks confirm unrelated tools and their skill catalogs are absent from model input.

## 0.13.23 (2026-10-11)

- Rabi assistant preset metadata states that all Rabi APIs are callable.
- Accept URL-encoded resource IDs while preserving same-origin, malformed-encoding and nested-traversal checks without endpoint filtering.

## 0.13.22 (2026-10-11)

- Remove Manager endpoint, method, business-header and payload allowlists in both Rabi presets; all Rabi APIs, including future endpoints, are callable.
- Rabi owns authorization, parameter validation, idempotency and version preconditions; preserve same-origin paths, Host/Manager identity, cancellation, receipts and no replay.
- Attach current lifecycle headers to mutations and support JSON values, text and binary bodies, binary responses and all response headers.
- Fix plugin-side rejection of home device discovery; device execution still requires user authorization and Rabi result confirmation.

## 0.13.21 (2026-10-10)

- Remove hash suffixes from workspace persona skill names and use readable persona and skill IDs.
- Display colliding descriptions together and load all active bodies with their original sources so host deduplication cannot discard a skill.

## 0.13.20 (2026-10-09)

- Allow exact pet motion POST and receipt GET paths; Rabi owns walking, teleport and receipts.
- Rabi assistant mode retains its three Rabi tools and excludes internal Desktop claim/result APIs.

## 0.13.19 (2026-10-09)

- Register Rabi assistant mode automatically, exposing only Rabi tools while preserving the bound persona.
- Share the scoped runtime guard with message-processing mode without changing its coordination policy or sibling sessions.

## 0.13.18

会话状态标签恢复常驻，放在会话文字左侧；绑定计划的标题隐藏最多两个分类前缀，悬浮保留原始标题。分组、平铺与搜索采用同一行身份和共享订阅。宿主通用插槽补丁随包交付，并提供升级前检查。

English | [简体中文](CHANGELOG.md)

## 0.13.17 (2026-10-09)

- Restore plan state through public row slots: a colored marker for idle rows and full status with stale-cache information in the hover card.
- Preserve host activity and interaction precedence; share the cache through framework subscription hooks with reversible disposal.
- Remove obsolete local badge and title slot dependencies; retain host titles and search presentation.

## 0.13.16 (2026-10-09)

- Allow exact GET help and send-capability endpoints without expanding write permissions or relaxing authentication.
- Treat thread list/read POST requests as reads so failures do not imply an uncertain write.
- Refresh plan context only for binding, status, progress, or compaction changes, not cache timestamps or title changes.
- Publish the DSH tool-mapping skill and catalog while retaining 0.13.15 API, icons, speech ownership, and bulk advancement.
- Validation: build, plugin tests, and plan-context integration. Installed runtime verification is separate.

## 0.13.15

- Move automatic reading controls to the independent dsh-speech-service plugin and remove the dependency on local upstream speech preference changes.
- Retain the existing manual player and Rabi synthesis endpoint.

## 0.13.14 (2026-10-07)

- 订阅语音服务的自动朗读偏好，依次播放当前会话新完成的回复；退出时取消合成与播放。
- Observe Speech service's automatic reading preference and play new replies serially, cancelling synthesis and playback on exit.

## 0.13.13 (2026-10-07)

- Reduce icon artwork by one third with a centered, padded viewBox.

## 0.13.12 (2026-10-07)

- Publish English and Chinese plugin display metadata and a dedicated SVG icon.

## 0.13.11

- Align maintenance lockfiles and peer versions with DSH 0.2.

## 0.13.10

- Update DSH compatibility requirements and interfaces for 0.2.1-alpha.1.

## 0.13.9

- Bulk advancement reuses the current check instead of rescanning its first page. Search and dispatch have separate progress bars and counts, with stop and recheck actions. Empty batches cannot be started, and requests resolve only the selected workspace.

## 0.13.8

- Add “Advance all idle sessions” to Check advancement. It checks every page in the current persona workspace, preserves existing eligibility rules, dispatches at most once per original idle session per pass, and reports checked, accepted, skipped, and uncertain counts.

## 0.13.7

- Explain advancement triggers, checks, and original-session dispatch; initially expand a status rule and show its persona description beside the editable prompt.

## 0.13.6

- 0.13.6: Restore verified plan identities and a credential-free origin from browser session storage before background reconciliation after reload. Previously open panels reopen immediately; credential-bearing URLs are never persisted.

- 0.13.5: Keep verified panel resolutions per session without the 32-entry eviction. Reconcile relevant plan events in the background, retain the last verified page with a stale notice on failure, and avoid showing another session's plan while switching.

- 0.13.4: Stop plan-event cache invalidation from iterating forever when a listener synchronously refills the same key; cover this reentry in a regression test.

- 0.13.3: Remember each session's right-side plan panel choice, respect the current sidebar when switching sessions or pages, and reuse the resolved binding without another query.

- Assemble plan context alongside the DSH system prompt; refresh it for binding, status, or progress changes and after compaction removes it. Cache refreshes, timestamps, and title or label changes alone add no snapshot; unknown bindings add no placeholder.

- 0.13.2: Reuse the resolved binding in the session plan panel and invalidate only affected entries on plan events. Rabi Web reuses full details by view revision.

- 0.13.1: Persist plan and step attribution selections across messages and Host restarts without expiry; unbound selections cannot authorize tool edits.

- 0.13.0: Add persona status-specific advancement settings, preview, and selected dispatch to workspace Rabi plans; automation defaults off, with durable deduplication and approval and original-session guards.

- Allow exactly `GET /api/agent/help` and `GET /api/agent/send/capabilities` through `rabiroute_manager_api`, retaining ordinary queries, existing path checks, dynamic discovery, identity validation and authentication. No additional write methods or other APIs are allowed.
- Add regressions for normal queries, rejected writes, encoded paths, adjacent APIs, mismatched Host identity and unready Manager. Installation and post-restart acceptance remain pending.

## 0.12.0

- Cache workspace plan pages and retain plan event identities. Transfer changed rows and necessary page metadata instead of replacing whole pages or refetching unchanged reopened pages.
- Coalesce events, preserve unchanged rows, bound cached pages, and reconcile reconnects, insertion, deletion, and ordering changes.

## 0.11.3

- Workspace plans open only their bound sessions. Remove independent plan navigation to keep details aligned with the current session.

## 0.11.2

- Coalesce plan events without aborting in-flight page requests.

## 0.11.1

- Ignore empty workspace plan filters; fit the dialog and retain the page during event refresh.

## 0.11.0

- Add workspace plan discovery with routed-persona and live DSH-session scope, keyword/status/tag filters, sorting, pagination, event refresh, lazy details and bound-session selection. Requires the Rabi read-only plans/query endpoint and host workspace.actions slot.

## 0.10.3

- Hide up to two leading category tags in plan-bound sidebar titles without changing durable titles or status colors. Reuses the event cache and requires the host session.title slot.

## 0.10.2

- Include the current DSH session in embedded plan URLs so Rabi can hide guidance, self bindings and empty Agent sections.

## 0.10.1

- Keep the multi-plan execution guard active until every pending attachment is explicitly assigned, even after a plan has been selected.

## 0.10.0

- Add background conversation attachment archiving, explicit multi-plan attribution and step file records. Retain pending items and confirm writes with strong ETags, idempotency keys and authoritative readback.

## 0.9.5

- Add bound-plan context and detail tool arguments using the shared summary cache, with multiple plans, stale indicators and unbinding cleanup.


English | [简体中文](CHANGELOG.md)

## 0.9.4

Show completed summary pages during cold refresh; retain bindings on later failures and remove missing entries only after a complete scan. The configurable background deadline defaults to 120 seconds.

## 0.9.3

Multiple bound plans display a selectable directory, retain role routes and Rabi status colors, and mount only the selected detail page.

## 0.9.2 — 2026-09-21

- Subscribe to Manager plan and status-catalog events, coalesce refreshes and calibrate on reconnect without healthy-state polling or color changes.

## 0.9.1 — 2026-09-21

- Use the authoritative Rabi summary presentation labels and palette.
- Preserve badge colors and text during refresh, expiry and transient failure; stale information stays in the tooltip. Keep badges after session titles.

## 0.9.0 — 2026-09-21

- Add session plan-status badges backed by one shared asynchronous summary cache.
- Handle conflicting bindings, stale results, refresh deadlines, page budgets, visibility and disposal.
- Require the generic host session-badge slot; Rabi behavior remains in this plugin.

## 0.8.0 — 2026-09-21

- Discover persona skills by session workspace through the official catalog, loader and explicit invocation; refresh expired bindings and isolate workspaces.
- Resolve task-bound plans without Hook persona records while preserving conflicts and incomplete-read errors.
- Accept required-ready degraded Managers, separate diagnostics from identity verification, and retain uncertain-write handling without replay.
- Validate builds, provider behavior and real DSH registry integration with anonymous fixtures.

## 0.7.2 — 2026-09-20

- Mount the microphone as a flex item on the official custom-answer row, outside the overlapping `.field` grid cell, with a visible bordered icon.

## 0.7.0 — 2026-09-20

- Add a message-processing session preset limited to Rabi messaging, Agent sessions/task coordination and plan management; deny command/file access and other tool execution.
- Extend the Manager tool with persona discovery, persona messages and receipts; deny attachment reads/writes in message mode.
- Define a dedicated coordinator that delegates research, design and execution; include memory, plan, persona-skill and collaboration guidance with the current session identity while preserving Rabi business reads and memory maintenance.

## 0.6.2 — 2026-09-20

- Move voice input to a clickable microphone icon at the right edge of the official custom-answer field so the textarea no longer intercepts clicks.

## 0.6.1 — 2026-09-20

- Wait for the official question composer before wrapping, so the custom-branch label and microphone are not dropped by plugin order.
- Attach extras after the official textarea appears; only the official custom-answer field is enhanced.

## 0.6.0 — 2026-09-19

- Wrap the official `ask_user_question` card: label free text as "Your own branch" and add Rabi default-ASR voice input on that field.
- Add same-origin `POST /rabiroute/speech/asr` using the current default ASR (preloaded `faster-whisper/small` here) to transcribe browser WAV into the official controlled field. No model override, service start, or fake option clicks.
- Tests cover defaults, offline/missing ASR, invalid audio, cross-origin rejection and textarea fill. Live recording remains an installed-page check.

## 0.5.0 — 2026-09-19

- Replace queued host playback with a 24px browser mini player: indeterminate generation state, duplicate-click protection, play/pause, seeking and timestamps.
- Generate WAV with Rabi defaults, retain audio only in page memory and release it on unmount. Add speechTimeoutMs; restart DSH and refresh the page to update both endpoints.

## 0.4.1 — 2026-09-19

- Correct default TTS selection using the live service contract: `defaults.tts` identifies a provider; its `providers.tts` entry supplies the model. Send the provider/model pair and preserve concrete rejection details.

## 0.4.0 — 2026-09-19

- Adds a speaker action to read one finalized reply using Rabi's current default TTS. Offline services are reported without automatic startup; missing playback receipts remain uncertain without retries.
- Adds the same-origin speech adapter and tests for defaults, offline services, request validation, duplicate clicks and uncertain outcomes. Installed UI and audible playback acceptance remain pending.
- Speech accepts a live degraded Manager only when required capabilities and instance identity are verified, then checks TTS readiness separately. Other tools and plan interfaces retain full health requirements.

## 0.3.0 — 2026-09-17

- **"Locate Agent" now works for non-DSH sources.** A non-`dsh` `agentAdapter` used to throw "Navigation for this external Agent adapter is not supported", so a `codex` row rendered its header as a button that only reported an error when clicked. Adapters such as `codex` are now handed to RabiRoute to raise that client's window — the local DSH client does not hold that session at all, so deciding it here could only guess.
- Adds the same-origin route `POST /rabiroute/locate-agent`, carrying only `{ agentAdapter, threadId }`. Rabi declares no CORS policy for the DSH origin, so the browser cannot reach the Manager directly and the Host answers for it: it verifies `/meta` identity, then calls `POST /api/agent/threads` (`action=open`). Only those two fields travel; no message body and no credentials are proxied.
- A `dsh` source is unchanged: matched by full ID in the local catalog and selected in place, with no detour. An `agentAdapter` outside Rabi's supported set is refused before any request is sent, while Rabi's own rejection reason travels back verbatim instead of being rewritten into something vaguer.
- The folded row's locate hint now explains that DSH switches in place and other adapters are handed to RabiRoute.
- Acceptance: 68 source tests pass (13 new `locate-agent` tests, including one **over a real HTTP server with no injected test seams**). Measured against the running Manager: the codex session from the reported screenshot returns `opened` with `owner=codex_desktop` and the correct title; a forged id, an unsupported adapter, a missing id, a malformed body and a wrong method each return their own precise reason.

## 0.2.2 — 2026-09-16

- **Parse `plan` and `system` sources too.** Only `类型：Agent｜…` was recognized before; every other kind fell back to flat raw text, which left system events such as `agent_request_reminder` spread across the conversation. Each kind is now parsed from its own identity fields — a plan from its name and id, a system event from its name, type and id plus any optional actor and route values.
- **Plan and system rows fold by default.** Their header states what they describe (`计划 · name (id)` / `系统 · event name · event type`) and the body sits behind an inline toggle. Neither names a locatable session, so neither offers "Locate Agent"; Agent rows keep their existing always-visible body and navigation.
- A folded body is not rendered and `projectUserText` does not run; expanding or "View original message" still returns the complete original.
- Strictness is unchanged and now more explicit: fields mixed from another source kind, a half-written source identity, `消息端` and any unknown spelling still fall back to raw text.
- Acceptance: 53 source tests pass (18 envelope, 11 client). Deployed-instance acceptance is pending.

## 0.4.0 — 2026-09-19

- Clarify Rabi shared business ownership and DSH local adaptation, with common contracts reusable by Codex and other Agents.
- Record the scope of sender headers, original-message viewing and session navigation. UI integration first evaluates public plugin replacement and ordinary-message compatibility without changing historical records.

## 0.2.1 — 2026-09-16

- **Correct the entry's visibility condition.** 0.2.0 gated the button on availability (a plan already bound), which hid the entry during the ordinary interval when a session is persona-bound but Rabi has not recorded a plan yet — precisely when an entry is wanted. It now appears whenever the session has a Rabi persona binding (the Host route returns a non-empty `roleId`), and stays hidden when `roleId` is empty (unbound, or Manager unreachable).
- **The entry is Rabi's icon button.** Taken from `RabiRoute/assets/rabiroute-icon.png`, downscaled to 64px and inlined into the client bundle (new `src/plan-icon.js`, ~4 KB) rather than fetched: the DSH client has no dependable URL for Rabi's static assets, and a fetch would blink an empty button. The icon-only control uses the button's 28×28 form, with `launcherHint` as both title and accessible name.
- **Auto-open still requires a bound plan**, so a bound session without one does not open an empty column; a manual click is not restricted.
- Closing is unchanged and now documented: closing and collapsing belong to DSH's right column, and a manual close is not undone by switching sessions because auto-open is deduplicated per session.
- Acceptance: 46 source tests pass (including new assertions for the icon and for a bound session with no plan still showing the entry); the DSH bundle is confirmed to carry the entry registration and the icon. Display in the running instance remains to be accepted.

## 0.2.0 — 2026-09-16

- Add a right-Sidebar "Rabi plan" panel: it opens once for a session bound to a Rabi plan, and the entry beside the session title reopens it at any time; the panel shows **the one plan bound to that session**, with no catalog, paging or memory panels.
- The binding criterion is Rabi's own rule, `plan.taskBinding.sessionId` (including the secretary binding); DSH introduces no second judgement. A session bound to several plans is reported and named rather than resolved by choosing, matching Rabi's own semantics.
- The panel neither re-draws nor caches a plan: the Host gains the same-origin read-only route `GET /rabiroute/plan-panel?sessionId=…`, which reads the session binding, pages through the role's current plan summaries to match the binding, maps the role to a route, and returns Rabi's single-plan address; Rabi's own interface renders the content.
- Every failure returns its own reason (`unbound` / `no-plan` / `multiple-plans` / `unrouted` / `no-session` / `unreachable`); an unavailable Manager reports only the reason and never a plan inferred from local data.
- The plan tab registers as an independent page type under this plugin's own id and takes over no existing tab type; Manager addresses are still discovered and identity-checked against `/meta` per operation.
- The Rabi side stays within its existing read-only interface: no Manager backend change, so shipping alongside it needs only the front-end Web hot patch (the plan page's `/routes/:id/plan/:planId` focus address). No plan body is read and the full catalog is never pulled.
- Acceptance so far: source tests on both sides (46 for this plugin, 302 for Rabi WebGUI) and read-only probes against a real Manager pass; end-to-end rendering of the single-plan view, plugin installation, DSH UI display and cross-machine sync remain unverified.

## 0.1.5 — 2026-09-14

- Align DSH tools with the current Codex/Manager contract using per-operation Host discovery, health and generation/instance checks; remove fixed-port defaults and prompt addresses.
- Add restricted version/idempotency headers, full response metadata, post-write identity checks and explicit uncertainty. Business requests are not automatically replayed.
- Add read-only health and sending-receipt queries, stricter paths/redirects, source-conflict validation and cancellation handling.
- Synchronize source and packaged entry in the build; add connection/failure regressions and remove unloaded legacy no-op invariant modules.
- Published a pinned commit and verified isolated installation through the official installer. The installed package passed dynamic Host discovery and read-only `/meta` checks. Production-profile installation remains subject to local transaction checks; the separate DSH Hook, real delivery and storage writes are outside this read-only acceptance.

## 0.7.1 — 2026-09-20

- Add a question-card automatic voice switch using live Rabi microphone settings and the official draft/submit path.
- Follow silence segmentation, adaptive thresholds, ASR model and auto-submit policy; cancellation and navigation discard pending submission.

### Skill distribution (Unreleased)

- Add the DSH-only tool skill and distribution catalog; anonymize business-role fixtures while preserving distinct identities.

## 0.13.43

Set localAgentUnrestricted to true for local Agents to use the Host-published loopback endpoint without pre/post HTTP identity checks. Remote endpoints retain their checks; uncertain writes are never replayed.

## 0.13.44

Remove an unused peer dependency that prevented fixed GitHub installation.

## 0.13.45

Unrestricted local transport also bypasses extra Rabi tool denials and records the local policy. Remote responses cannot opt themselves into local mode.
