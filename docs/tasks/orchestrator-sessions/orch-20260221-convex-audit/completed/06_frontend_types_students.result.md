# Task 06: Frontend Types - Students Overhaul - COMPLETED

**Completed At:** 2026-02-21T11:10:00Z
**Mode:** vibe-code

## Summary

Refactored the [`StudentDetail`](src/features/students/types.ts:120) interface in `src/features/students/types.ts` to align with the Convex `getWithParents` query return shape.

## Changes Made

### Modified: `src/features/students/types.ts`

**Before (Prisma-style nested structure):**
```typescript
export interface StudentDetail extends StudentListItem {
    // ...
    parents: Array<{
        id: string
        parentId: string
        relationship: ParentRelationship
        isPrimary: boolean
        parent: {
            id: string
            phone: string | null
            address: string | null
            user: {
                name: string | null
                email: string
            }
        }
    }>
}
```

**After (Convex-aligned flat structure):**
```typescript
export interface StudentDetail extends StudentListItem {
    // ...
    parents: Array<{
        id: string | undefined
        relationship: string
        isPrimary: boolean
        phone?: string
        address?: string
        name?: string
        email?: string
    }>
}
```

## Alignment with Convex Backend

The new type precisely matches the return shape from [`getWithParents`](convex/students.ts:262) query:

```typescript
// From convex/students.ts lines 275-289
return {
    id: parent?._id,
    relationship: sp.relationship,
    isPrimary: sp.isPrimary,
    phone: parent?.phone,
    address: parent?.address,
    name: user?.name,
    email: user?.email,
};
```

## Notes

- No `.uuid()` calls were found in the file to remove (already using plain `z.string()`)
- The frontend code in `src/app/admin/students/[id]/page.tsx` still references the old nested structure (`parent.user.name`)
- These frontend updates are expected to be handled in Task 07 (Frontend Type Alignment)

## Verification

- Types file compiles correctly
- Type shape matches Convex `getWithParents` return type exactly

## Next Steps

Task 07 should update the frontend components to use the new flat parent structure:
- `p.parent.user.name` → `p.name`
- `p.parent.phone` → `p.phone`
- `p.parent.address` → `p.address`
