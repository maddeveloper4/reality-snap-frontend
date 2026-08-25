# Reality Snap: Filter & Enum Audit Report

**Date:** August 24, 2026
**Scope:** Review of frontend filtering mechanisms and API query parameter wiring.

## Overview
A comprehensive audit was performed across all listing and directory pages in the frontend to identify any filters that were:
1. Implemented on the frontend but ignored by the backend API.
2. Suffering from enum value mismatches.
3. Using improper local data filtering instead of server-side queries.

### Conclusion on Local Filtering
**Result:** **PASS**
There are no instances of the frontend improperly fetching large datasets and filtering them locally using JavaScript arrays (`.filter()`). All directory pages (Projects, Properties, Brokers, Builders, Auctions, etc.) correctly construct a query parameter payload and delegate the filtering and pagination to the backend API.

---

## 1. Fixed Filter Mismatches

The following discrepancies were identified and **already fixed** in the codebase:

### A. Magazine Page (`/magazine`)
- **Issue:** Enum Mismatch
- **Description:** The category tabs on the frontend were sending `market_reports`, `buyer_guides`, `investment_tips`, and `area_insights`. The backend `Zod` validation schema explicitly expects `news`, `buying_guide`, `market_trends`, and `magazine_edition`.
- **Resolution:** Updated the `categories` array in `src/pages/magazine/index.js` to strictly match the backend enums.

### B. Projects Hub (`/projects`)
- **Issue:** Query Parameter Key Mismatch
- **Description:** The frontend was capturing the property type filter under the state key `propertyType` and sending it in the query payload. However, the backend `project.service.ts` expects the query parameter to be `projectType`.
- **Resolution:** Refactored the frontend state and URL query parameter bindings from `propertyType` to `projectType` in `src/pages/projects/index.js`.

---

## 2. Outstanding Action Items (Unwired Filters)

The following filters exist in the frontend UI but are currently **ignored by the backend API**. These require backend modifications to become functional:

### A. Properties Page (`/properties`)
**File:** `src/pages/properties/index.js`

1. **Furnishing Status (`furnishing`)**
   - **Frontend:** Sends values like `unfurnished`, `semi-furnished`, `fully-furnished`.
   - **Backend Status:** Ignored. Not present in `propertyQuerySchema` (`property.validator.ts`) or handled in `getProperties` (`property.service.ts`).
   
2. **Possession Status (`possessionStatus`)**
   - **Frontend:** Sends `ready_to_move` or `under_construction`.
   - **Backend Status:** Ignored.

3. **Verification Status (`isVerified`)**
   - **Frontend:** Sends a boolean filter for verified properties.
   - **Backend Status:** Ignored. 

**Recommended Action:** 
Update `propertyQuerySchema` in `backend/src/modules/property/property.validator.ts` to accept these three optional keys, and update the MongoDB filter construction in `backend/src/modules/property/property.service.ts` to process them.
