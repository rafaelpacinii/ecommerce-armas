# Resource and action segments in browser URLs

Accepted 2026-12-11. Amends ADR 0010.

Use /minha-conta/meus-pedidos/{code-or-uuid}/detalhes and the sibling
pagamento action for numeric-domain orders. Preserve query and fragment
during redirects from existing links. For administrative customer records
use /admin/clientes/{id}/detalhes. Other labeled records use a readable
slug with the numeric ID suffix already understood by the legacy parser.
Numeric keys are visible and enumerable. Keep personal data out of labels
and enforce ownership and staff roles on the server as before. Retain
the previous base-36 decoder for incoming bookmarks only.
