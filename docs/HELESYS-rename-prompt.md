# Rename OnlineFS to HELESYS

Apply the new product name to the existing leave application in `D:\Projects\OnlineFS`. The shared .NET backend is in `D:\Projects\AutoID\src\AutoID`. Limit backend edits to the parts that present the leave system to users and the compatibility checks those changes need.

## Use the approved spelling

- Use **HELESYS** as the short name, always in uppercase.
- Use **Hiblow Electronic Leave System** as the expanded name. The browser title and full application name should read **HELESYS — Hiblow Electronic Leave System**.
- Preserve the corporate HIBLOW logo, icons, legal company name and approved leave form headings. Keep AutoID's own branding.

## Apply the name throughout the experience

1. Inspect the existing screens, metadata, notifications, exports and backend messages. Distinguish public labels from stored identifiers before editing.
2. Show the acronym and full name together on employee and administrator sign-in, including narrow phones. Preserve the portal switch, keyboard access, sign-in controls, colors and existing layout conventions.
3. Use the short name in the signed-in header, mobile navigation, tutorial, routing instructions, notification settings, install and update prompts, offline page and recovery messages. Centralize the display names for shared frontend use.
4. Update the page title, description, application name, Apple Home Screen label and web manifest. Keep the manifest ID, scope, start URL, shortcut destinations, icons and service worker registration stable.
5. Update browser push titles, local test alerts and the service worker fallback. Keep the existing privacy protections, delivery rules and destinations. Do not send live messages.
6. Name new leave backup downloads and safety copies `HELESYS_Backup_…zip`. Keep existing filenames intact. Recognize both previous and current names in backup lists, downloads, verification, recovery and cleanup. Keep the versioned archive product identifier and integrity checks unchanged.
7. Refresh the README and current user and operator instructions. Preserve historical deployment notes, audit records and exact technical paths.

## Preserve existing installations

Keep the public URL, project folder, repository and package names, environment variables, container names, authentication audience, API routes, database, local storage keys, event names and cache keys. Avoid database migrations and changes to employee permissions, balances, leave policies, approvals or sign-in behavior. Preserve unrelated work in both projects.

## Verify and report

- Check both login modes on desktop, tablet and phone widths in light and dark themes. Confirm users can switch modes and reach the sign-in button. Check the header and mobile drawer with synthetic accounts.
- Run the frontend tests, type check, production build and bundle budget check. Inspect the generated HTML, web manifest, offline page and service worker.
- Build the shared backend and test creation, verification and restoration using isolated synthetic backups, including an archive with the old prefix.
- Search for leftover user-visible names. Document any retained technical identifiers, checks that could not run and existing warnings. Summarize what changed and whether a migration is required.
- Leave the changes ready for review. Do not deploy, push, contact users or change live data.
