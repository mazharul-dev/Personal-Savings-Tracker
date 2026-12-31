# Data Reconciliation Report — Uttoron 2027

**Inspection Mode:** Read-only (`GET https://uttoron.esystem.dev.cv/api/public`)  
**Total Public Members Returned:** 29

## Confirmed Duplicate Member ID
| Member_ID | Member_Name | Amount | Status (Jan 2027) |
| :--- | :--- | :--- | :--- |
| `M029` | **রূপক ভাই** | 2500 | `Paid` |
| `M029` | **মিজান ভাই** | 2500 | `Paid` |

## Root Cause
Prior to Phase 2, `POST /api/admin/member` generated IDs using `'M' + String(db.members.length + 1).padStart(3, '0')`. After a member (such as `M018` / `M020` / `M029`) was deleted, `db.members.length` decreased, causing the next created member (`রূপক ভাই`) to receive `M029`, colliding with existing `মিজান ভাই` (`M029`).

## Ownership & Migration Analysis
- **মিজান ভাই** is original member `#29` (`M029`) from `Uttoron NGO.xlsx` / `Monthly Member Payment & Winner Management System (1).xlsx`.
- **রূপক ভাই** was added later and should be assigned **`M031`** (verified unused in the public list; highest existing ID is `M030` `সাইফুল ভাই`).
- **Ambiguity Note:** Because both `রূপক ভাই` and `মিজান ভাই` currently share `MemberID: "M029"` in `monthlyRecords`, any `M029` payment record in `server/data/db.json` is currently `Paid` for Jan 2027 (`2500`). During approved migration on the VPS, inspect `monthlyRecords` for `M029` and confirm whether `রূপক ভাই` (`M031`) should also have a `Paid` record for Jan 2027.
- **Next Counter:** Set `db.counters.nextMemberNumber = 32` (assuming `M031` is assigned to `রূপক ভাই`).
