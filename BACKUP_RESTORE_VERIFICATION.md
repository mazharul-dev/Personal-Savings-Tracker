# Backup & Restore Verification — Uttoron 2027

## 1. Development Restore Test (`tests/api.test.mjs` #11)
- **Status:** **PASS (Development — Isolated Test Snapshot)**
- **Method:** Restored a populated development test snapshot into isolated `server/data/restore-test-db.json` and booted a fresh Express server on port `5097`.
- **Verified:** Server startup, admin authentication (`admin` login succeeded), member records (`>= 35` members preserved), historical payment records (`M008` Jan 2027 `Amount: 17500`, `Status: Paid`), and financial totals.

## 2. Local Backup Validation
- **Status:** **PASS (Integrity & Checksum Only)**
- **Artifact:** `qa-evidence/backups/db-phase4-20261230-182003.json` (`18,309` bytes, SHA-256: `CF9E196E6220C65FB0EB1E7A32C31AF33365A38AC3BDB1882849EE1B18688B17`)
- **Verified:** Valid JSON structure and `29` member records. *(Note: This local snapshot was validated for JSON integrity/checksum, not booted in the isolated restore test.)*

## 3. Actual Production VPS Backup Restoration
- **Status:** **NOT TESTED / BLOCKED**
- **Details:** Live VPS pre-deployment backup and restoration have not been executed yet; pending explicit owner approval for production deployment.

## 4. Public Access Restriction
- **Status:** **PASS (Development)** (`express.static` serves only `dist/`; `server/data/` and `qa-evidence/` are unreachable over HTTP).
