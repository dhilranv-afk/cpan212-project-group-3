# M5 – Lessons Learned and Corrective Action Report

## 1. Milestone Overview

The M5 submission received a group grade of **95/100 (95%)**.

The evaluator assessed commit `11c1889`, the last commit before the submission deadline. Later deployment and M6 documentation commits did not change the M5 result.

Overall, the authentication and authorization implementation demonstrated strong security practices.

## 2. Successful Implementations

The evaluator tested and confirmed the following:

- Consistent authentication error messages for incorrect email addresses and passwords.
- Session regeneration after successful authentication.
- Appropriate session cookie security flags.
- Application startup refusal when `SESSION_SECRET` is missing.
- Authentication enforcement across all write routes.
- Authorization checks preventing users from accessing other users' goals and entries.
- Helmet security middleware.
- Rate limiting on registration and login endpoints.

All these checks passed.

## 3. Areas Requiring Improvement

### 3.1 Password Length Validation

The application currently allows passwords up to 128 characters.

However, bcrypt only processes the first 72 bytes of a password. This means longer passwords can be accepted while characters beyond that limit are ignored during hashing.

**Required correction:**

Validate the byte length before hashing using `Buffer.byteLength(password) > 72`.

### 3.2 Database Seed Script

The `npm run seed` command fails with `Goal owner is required`.

The seed script attempts to create goals without first creating an associated user.

**Required correction:**

1. Create a seed user.
2. Retrieve the user's ID.
3. Associate seeded goals with that user.
4. Run the seed command again.
5. Verify successful database creation.

### 3.3 API Testing Documentation

The `api/README` Testing section does not provide sufficient authentication and authorization testing instructions.

**Required additions:**

- Login requests using a cookie jar.
- Examples of accessing protected endpoints.
- Expected HTTP 401 Unauthorized responses.
- Expected HTTP 403 Forbidden responses.
- Instructions for verifying session-based authentication.

## 4. Individual Contributions

According to the evaluator's review of the M5 commit history:

| Group member | M5 contribution |
|---|---|
| Ranveer Dhillon | All identified M5 commits |
| Nathaniel Oseni | No M5 commits identified |
| Ashley Green | No M5 commits identified |

All identified M5 commits were authored by Ranveer Dhillon. Consequently, the evaluator assigned him the M5 implementation contribution credit.

## 5. Corrective Action Plan

| Issue | Corrective action | Priority |
|---|---|---|
| Bcrypt password limit | Enforce a 72-byte maximum | High |
| Seed script failure | Create a user before seeding goals | High |
| Missing authentication tests | Add cookie-jar examples | Medium |
| Missing authorization tests | Document 401 and 403 examples | Medium |

## 6. Lessons Learned

1. **Security validation:** Password validation must account for the underlying limitations of the hashing algorithm.
2. **Database relationships:** Seed scripts must respect database relationships and create parent records before dependent records.
3. **Testing documentation:** Security features should have reproducible testing instructions.
4. **Code review:** Authentication and authorization should be tested independently.
5. **Contribution tracking:** Consistent commits and clear contribution records are important for group milestones.

## 7. Final Assessment

The group achieved a strong M5 result of **95/100 (95%)**.

The evaluator confirmed that the major authentication, session security, authorization, and rate-limiting checks passed.

The remaining deductions concerned password byte-length validation, database seeding, and incomplete API testing documentation.

These findings provide clear corrective actions for improving the project's reliability, security, and maintainability.

**Final M5 Grade: 95/100 (95%)**
