# Security Policy

## Supported versions

Security fixes land on the default branch (`main`). Tagged releases follow `main`; use the latest commit or release when deploying.

## Reporting a vulnerability

**Please do not open public GitHub issues for security problems.**

Email **riverlee798@users.noreply.github.com** (or open a private [GitHub Security Advisory](https://github.com/riverlee798/tinyagent/security/advisories/new) on this repo) with:

- Description of the issue and plausible impact
- Steps to reproduce or proof-of-concept
- Affected paths (e.g. `http_get` tool, playground, provider config)

We aim to acknowledge within **72 hours** and share a remediation timeline when confirmed.

## Scope notes

- `http_get` blocks obvious private/local hosts but is not a full SSRF firewall — do not expose unauthenticated agent endpoints to the open internet without your own guardrails.
- `DemoProvider` is offline and deterministic; production risk shifts to **your** API keys, tool surface, and deployment boundary.

Thank you for responsible disclosure.