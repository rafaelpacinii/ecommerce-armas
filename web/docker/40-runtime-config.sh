#!/bin/sh
set -eu
# Injects runtime API base URL (/api in VPS production) and public Stripe publishable key.
jq -n \
  --arg apiUrl "${PUBLIC_API_URL:-/api}" \
  --arg stripePublishableKey "${STRIPE_PUBLISHABLE_KEY:-}" \
  '{apiUrl: $apiUrl, stripePublishableKey: $stripePublishableKey}' \
  > /usr/share/nginx/html/config.json
