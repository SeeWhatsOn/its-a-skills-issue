Title: sail-finance: remember each panel's user channel in its saved workspace

## Feature Request

### Description of Problem:

When I put a panel's app on a user channel in `sail-finance` (e.g. "Red") and then reload the page or switch workspaces and back, I want that panel to be on the same channel again, so a saved workspace restores how its apps are linked as well as where they are.

Today `sail-finance` saves each panel's app id, URL and Dockview position (`stores/workspace-store.ts`), but not its user channel. On reload every app reconnects with no channel, and the user has to re-pick channels panel by panel. That undoes most of the value of a saved multi-app workspace (see #390).

### Potential Solutions:

Keep the channel on the saved panel, and put it back when that panel's app connects again. The agent already exposes everything needed (`@finos/sail-browser-agent`, `sail-desktop-agent-controllers.ts`):
- `agent.apps.onConnect(metadata)`, where `metadata.hostIdentifier` is the host panel id
- `agent.apps.onDisconnect(instanceId)`
- `agent.channels.onAppChannelChange({ instanceId, channelId })`
- `agent.channels.getAppChannel(instanceId)` and `agent.channels.changeAppChannel(instanceId, channelId)`

**1. Store (`stores/workspace-store.ts`)**
- `Panel.channelId?: string`. Absent means no channel, which keeps old persisted state valid.
- `setPanelChannel(panelId, channelId | null)` finds the panel in any workspace or tab. It sets `channelId`, or deletes it on `null`, and bumps `timeLastSaved`. Return early when the value is unchanged, so channel events don't cause needless persist writes.
- `getPanelChannel(panelId): string | null`.
- Searching every workspace for a panel id is fine because panel ids are unique across workspaces. They double as FDC3 instance ids, which #390 also relies on.

**2. A small, framework-free module (`stores/panel-channel-persistence.ts`)**

```ts
export function persistPanelChannels(
  agent: Pick<SailDesktopAgent, "apps" | "channels">,
  getStore: () => Pick<WorkspaceStore, "setPanelChannel" | "getPanelChannel">,
): () => void // disposer
```

- Keep a `Map<instanceId, panelId>`, filled on `onConnect` from `metadata.hostIdentifier ?? metadata.instanceId` and cleared on `onDisconnect`. The validated instance id can differ from the host panel id.
- **On connect:** if the panel has a saved channel and `getAppChannel(instanceId)?.id` isn't already it, call `changeAppChannel(instanceId, saved)` inside `queueMicrotask`. The agent must finish its own connect handling first. `.catch` and log; never throw.
- **On channel change:** `setPanelChannel(panelIdByInstanceId.get(instanceId) ?? instanceId, channelId)`.
- Return a disposer that unsubscribes all three listeners.

Taking `getStore` as a function, rather than the store state, means it always reads current state. Keeping React out of the module makes it testable with a fake agent.

**3. Wiring (`main.tsx`)**

```ts
// Before start(), so apps restored with the workspace rejoin their saved channel on connect.
persistPanelChannels(agent, useWorkspaceStore.getState)
agent.start()
```

**Interaction with #390:** "Save current as" copies panels with `{ ...panel, panelId: newId }`, so the copy keeps each panel's channel and needs no extra work.

**Considered:** restoring the channel from the panel or iframe component on mount instead. That was rejected because the component mounts before the app's WCP handshake completes, so there's no validated instance to change yet. Hooking `onConnect` avoids the race.

### Suggested Test Cases

Store (vitest, `createWorkspaceStore()`):
- Save, update and clear a panel's channel (`null` removes `channelId`).
- `setPanelChannel` and `getPanelChannel` on an unknown panel id are no-ops / `null`.
- `duplicateWorkspace` (#390) keeps each panel's channel on the copy.

`persistPanelChannels` with a fake agent (simple listener registries for `onConnect`/`onDisconnect`/`onAppChannelChange`, plus `vi.fn()` for `getAppChannel`/`changeAppChannel`):
- A channel change is saved against the panel.
- When `hostIdentifier` differs from `instanceId`, the change is saved against the host panel id.
- On connect, a saved channel triggers `changeAppChannel(instanceId, saved)` (await a microtask).
- On connect, nothing happens when no channel is saved, or when the app is already on the saved channel.
- After the disposer runs, events are ignored.

E2E (optional): join a channel, reload, and the panel's channel selector shows the same channel and the app receives broadcasts on it.

