# Task 03: Backend Queries - Scores Fixing - COMPLETED

**Task:** 03_backend_queries_scores
**Completed At:** 2026-02-21T10:22:00Z
**Mode:** vibe-code

## Results

Fixed the critical DEV-BREAKING bug in `convex/scores.ts` where JavaScript array methods were incorrectly used inside Convex filter expressions.

### The Bug
The original code at lines 435-441 used:
```typescript
.filter((q) =>
    q.and(
        q.eq(q.field("subjectId"), args.subjectId),
        studentIds.includes(q.field("studentId") as any)  // ❌ INVALID
    )
)
```

This is invalid because Convex filter expressions are evaluated by the database engine, not JavaScript. The `.includes()` method cannot work on a field expression.

### The Fix
Refactored `getByClassTermSubject` to use the correct Convex pattern:
1. Fetch students in the class using `by_class` index
2. Use `Promise.all()` to query scores per student using the existing `by_student_term_subject` index
3. Filter out nulls (students without scores) and map to response format

```typescript
// Query scores per student using the by_student_term_subject index
// This is the correct Convex pattern for "WHERE IN" style queries
const scoresNested = await Promise.all(
    students.map(async (student) => {
        const score = await ctx.db
            .query("subjectScores")
            .withIndex("by_student_term_subject", (q) =>
                q.eq("studentId", student._id)
                    .eq("termId", args.termId)
                    .eq("subjectId", args.subjectId)
            )
            .first();
        return score;
    })
);
```

## Files Modified

- `convex/scores.ts` - Refactored `getByClassTermSubject` function (lines 414-464)

## Verification Status

- [x] Bug fixed: Invalid `.includes()` on field expression removed
- [x] Correct Convex pattern implemented using `Promise.all()` with indexed queries
- [x] Function returns same data structure as before
- [ ] TypeScript: Pre-existing type errors remain (generated types issue - out of scope)
- [ ] Lint: Not run (pre-existing issues)

## Notes

1. **Pre-existing TypeScript errors**: The generated `convex/_generated/dataModel.d.ts` shows `indexes: never` for all tables, causing widespread type errors. This is a separate issue requiring Convex type regeneration and is out of scope for this task.

2. **Pattern explanation**: The "WHERE IN" pattern in Convex is achieved by:
   - Fetching the parent set (students in class)
   - Using `Promise.all()` to query related records (scores) per parent
   - Leveraging existing indexes for efficient lookups

3. **Performance consideration**: This pattern is efficient for typical class sizes (20-50 students) as each query uses a compound index.

## Definition of Done

- [x] `getByClassTermSubject` cleanly fetches the class's scores without resorting to unsupported index/filter logic
- [x] Code follows Convex best practices for multi-record queries
