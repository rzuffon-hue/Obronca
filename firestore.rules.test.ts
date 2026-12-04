/**
 * Phase 0 TDD Security Test Matrix for `/daily_records/{recordId}`
 *
 * Covers the Dirty Dozen attack payloads and positive owner workflows:
 * 1. Mass Assignment / Extra Field Injection (`isAdmin: true`, `bonus: 999`) -> MUST DENY
 * 2. Ownership Spoofing (`uid: 'other-user-uid'` or mismatched `recordId`) -> MUST DENY
 * 3. Unauthenticated Create/Update/Delete -> MUST DENY
 * 4. Unverified Email Account (`email_verified: false`) Create/Update/Delete -> MUST DENY
 * 5. Type Confusion (`score: "999999"`, `stage: 99`, `wave: -1`, `careerKills: -5`) -> MUST DENY
 * 6. Oversized Strings (`playerName` > 24 chars, empty `playerName`) -> MUST DENY
 * 7. Invalid Date Key (`dateKey: "today"` or path traversal `../x`) -> MUST DENY
 * 8. Invalid Enum Values (`fishSpecies: "shark"`, `fishColor: "hacked"`) -> MUST DENY
 * 9. Timestamp Spoofing (`createdAt` != `request.time` on create, `updatedAt` != `request.time`) -> MUST DENY
 * 10. Immutable Field Tampering on Update (`uid`, `dateKey`, `stage`, `createdAt`, `isPublic`) -> MUST DENY
 * 11. Cross-User Update/Delete (user B updating/deleting user A's daily record) -> MUST DENY
 * 12. Unfiltered Collection List without `where('isPublic', '==', true)` -> MUST DENY
 *
 * Positive Workflows:
 * - Public `list` with `where('isPublic', '==', true)` -> MUST ALLOW
 * - Verified Owner `create` with exact ID `{uid}_{YYYY-MM-DD}_s{stage}` and `serverTimestamp()` -> MUST ALLOW
 * - Verified Owner `update` improving same-day score/kills/avatar with `updatedAt: serverTimestamp()` -> MUST ALLOW
 * - Verified Owner `delete` of own daily record -> MUST ALLOW
 */
export const FIRESTORE_RULES_TEST_CASES = [
  'deny_mass_assignment_extra_fields',
  'deny_ownership_spoofing',
  'deny_unauthenticated_write',
  'deny_unverified_email_write',
  'deny_type_and_range_violations',
  'deny_oversized_player_name',
  'deny_invalid_date_key_and_id',
  'deny_invalid_cosmetic_enums',
  'deny_timestamp_spoofing',
  'deny_immutable_field_modification',
  'deny_cross_user_update_and_delete',
  'deny_unfiltered_list_query',
  'allow_public_filtered_list',
  'allow_verified_owner_daily_create',
  'allow_verified_owner_same_day_update',
  'allow_verified_owner_delete',
  'deny_world_base_unfiltered_list',
  'deny_world_base_out_of_bounds_coords_or_level',
  'deny_world_base_cross_user_write',
  'deny_world_base_invalid_base_skin',
  'allow_world_base_public_filtered_list',
  'allow_world_base_verified_owner_upsert',
  'allow_world_base_valid_base_skin',
] as const;
