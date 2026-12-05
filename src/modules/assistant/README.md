# Assistant

Assistant routes natural-language management commands into a fixed set of supported actions using typed AI decisions. Store commands use `POST /api/v1/stores/me/assistant/commands`; platform commands use `POST /api/v1/platform/assistant/commands`.

## Execution path

1. The controller establishes Store membership or platform super admin access.
2. The service submits the command to `AiService.decide` with the appropriate typed questions.
3. The selected action is dispatched to the corresponding actions service.
4. Existing management services execute the operation with their authorization and lifecycle rules.

Store actions cover invitations, membership roles, removal, and leaving. Platform actions cover user bans, activation, sessions, roles, and Store suspension/reactivation. Authoritative action sets are [StoreAssistantAction](../../common/enums/store-assistant-action.enum.ts) and [PlatformAssistantAction](../../common/enums/platform-assistant-action.enum.ts).

The dashboard chat submits commands with `mode: "start"`. `/commands` returns the suggestions for that dashboard scope. When a command needs details, the response includes `status: "needs_input"`, a `draftId`, and the field to answer. Send the answer in `command` with `mode: "answer"` and that draft ID. A complete write command returns `status: "needs_confirmation"`. Submit `mode: "confirm"` with the latest draft ID to run it, or `mode: "cancel"` to discard it. Drafts expire after 15 minutes and are single-use, bound to the authenticated session and, for Store commands, the active Store. Calls with only `command` use the direct execution API.

The Store chat can list today's Orders using the user's time zone and show active, tracked Product variants with five or fewer available units. Availability subtracts reserved inventory from on-hand inventory.

Platform commands identify users by email and Stores by slug, for example `Suspend Store north-market`. To revoke every session for a user, say `Revoke all sessions for user@example.com`. For a temporary ban, the assistant asks for a duration. Answer that draft with an integer `banDurationSeconds` between 60 and 31,536,000 and a display label in `command`. The confirmation uses the selected duration.

`questions/` defines classification questions; `services/` separates classification from action execution; the repository resolves action targets. Unsupported classifications return a message. Some action failures are also represented in the action result's message, so HTTP success alone does not prove the requested change occurred.

When adding an action, update its enum, typed questions, dispatcher, target validation, and underlying permission checks together. AI classification selects a supported operation; it does not grant authority. See [AI infrastructure](../../infrastructure/ai/README.md), [Stores](../stores/README.md), and [Users](../users/README.md).
