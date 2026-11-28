TTMath V9.2.1 - UI & LOGIN LAYOUT PATCH

Changes:
- Restored centered, bounded account-management dialog.
- Fixed account creation form grid to two columns on desktop and one column on small screens.
- Added explicit login form sizing independent of Tailwind utility availability.
- Prevented form fields and modal contents from expanding beyond their parent.
- Added an 8-second timeout to teacher-side account list requests so the interface exits the endless loading state and falls back to local accounts/status.

Deployment:
- Upload the complete folder contents to the existing GitHub Pages repository.
- Keep the current cloud-config.json (if configured) and Firebase settings unchanged.
- Do not replace Firebase Database Rules as part of this UI patch.
- After deployment, hard-refresh (Ctrl+F5) and test teacher login, account management, student login, and account list refresh.

Important:
- Existing teacher password hash and local data are preserved.
- This patch does not reset passwords or change Firebase authentication/rules.
- Cloud login and account synchronization still require the real Firebase configuration and compatible database rules.
