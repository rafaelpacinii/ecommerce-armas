# Stable browser route references

## Status

Accepted on 2026-12-10.

## Decision

Use registered category slugs, business order codes and existing catalog order
UUIDs where available. Generate a readable label with a nonsequential route
reference for other addressable records. Customers, addresses and vault
exemplars use generic URL labels to limit exposure of personal data or serial
numbers.

The reference is a reversible, one-to-one representation of the existing
numeric key. This preserves links across renames and enables direct navigation
with the existing API. The reference does not grant access. Customer order
lookups by business code filter by the authenticated owner. Administrative
lookups retain the existing staff roles.

## Compatibility

Previously issued numeric links and slugs with numeric suffixes remain
readable. Write operations keep their existing API routes and payloads. No data
migration is needed.
