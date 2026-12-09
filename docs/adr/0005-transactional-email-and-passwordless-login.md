# 0005. Transactional email and passwordless login

## Status

Accepted.

## Context

The Angular application needs administrative self-service and the ability to deliver invitations, access codes, sign-in links, password recovery links and email confirmations. Keycloak owns credentials and issues application access tokens. PostgreSQL stores the local profile and its immutable Keycloak subject.

## Decision

The API uses a configurable SMTP relay through Quarkus Mailer. The API stores HMAC digests for short-lived, single-use challenges. Public requests return the same response for any well-formed address. The API sends login and recovery messages after the transaction commits. The profile sends an email confirmation only after the current password has been verified. Confirmation links may be opened on another device and are bound to the account and destination recorded at issuance. An account with an unverified address can confirm it using its existing credentials.

For sign-in, the API exchanges a short-lived, signed assertion for a Keycloak access token using the confidential backend client's JWT authorization grant. Keycloak trusts only the dedicated provider for that grant. The provider links the application subject to the same immutable Keycloak user ID. The API publishes the assertion's public signing key through JWKS and generates a fresh private key at process startup. This deployment uses one API instance. The grant issues a transient session. Signed-in users who want a session that survives a page reload can sign in with their password.

Password recovery and email changes use the Keycloak Admin REST API. A password reset or email change revokes Keycloak sessions, and already-issued access tokens retain their configured lifetime. The profile stores the application display name on the local person record. The application and Keycloak both record whether the current email has been confirmed.

## References

- [Keycloak JWT Authorization Grant](https://www.keycloak.org/securing-apps/jwt-authorization-grant)
- [Local VPS deployment](../DEPLOY_VPS_LOCAL.md)
