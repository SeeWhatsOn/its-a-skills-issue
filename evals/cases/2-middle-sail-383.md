Title: sail-desktop-agent: channelChangedEvent is sent to every listening app, not just the one whose channel changed

## Summary

When one app instance joins or leaves a user channel, `sail-desktop-agent` sends `channelChangedEvent` to **every** instance that has a `channelChanged` (or all-events) listener, not just the instance whose channel changed. Each receiving app's `userChannelChanged` handler then sees another window's `currentChannelId` as if it were its own.

## Affected version

Branch `feat/v3-beta` at `8aa89bfae4dab9a4d5282616c6baf49bd7560f75` (current tip of `origin/feat/v3-beta`).

## Root cause

`packages/sail-desktop-agent/src/handlers/channels/handlers.ts`, `notifyChannelChanged()` (L368–433), called from the join (L130) and leave (L161) handlers for the instance `instanceId`:

- L383–392 build `subscriberInstanceIds` from **all** registered `channelChanged` / `ALL_DA_EVENT_TYPES` listeners, across every instance.
- L397–411 send `channelChangedEvent { currentChannelId: channelId }` to each of those instances.
- `instanceId` is only used for the host-initiated fallback (L414–423) and `notifyChannelMembershipChanged`; it is never used to filter the subscribers.

The FDC3 2.2 `userChannelChanged` event (`addEventListener('userChannelChanged', …)`) reports the receiving app's *own* current user channel, so it should only reach listeners registered by `instanceId`.

## Steps to reproduce

1. Open two apps, A and B, that both call `fdc3.addEventListener('userChannelChanged', e => console.log(e.details.currentChannelId))`. Both start on no channel.
2. Put A on Channel 1 from the Sail channel selector.
3. B logs `fdc3.channel.1`, although B is still on no channel (`await fdc3.getCurrentChannel()` in B returns `null`).
4. Put B on Channel 2; A now logs `fdc3.channel.2` while A is still on Channel 1.

## Expected

Only A's listeners receive the event in step 2, and only B's in step 4.

## Impact

Apps that switch their context subscriptions on `userChannelChanged` act on the wrong channel. In our app, moving one panel to a colour channel made every other panel think it had moved, so they dropped their current selection.

Workaround on the app side: ignore the payload and call `getCurrentChannel()` whenever the event fires.

## Suggested fix

Only notify listeners owned by the instance that changed channel, e.g. filter the listeners with `.filter(listener => listener.instanceId === instanceId)` before building `subscriberInstanceIds`, and add a test with two instances that both listen for `channelChanged`.

