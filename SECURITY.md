# Security Policy

## Supported versions

Only the latest major version gets security fixes. Fixes ship as a patch or minor release of
that major. The [support policy](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/support)
covers versions, deprecations and the supported React versions and browsers.

| Version | Supported |
| ------- | --------- |
| 3.x     | Yes       |
| < 3.0   | No        |

## Reporting a vulnerability

Please don't open a public issue for a security problem. Report it privately through
[GitHub's private vulnerability reporting](https://github.com/abdelfatah-ashour/react-honey-hooks/security/advisories/new).

Include the affected version, the hook, and the steps or code that show the problem. You'll
get a reply within 7 days. If the report is confirmed, a fix is released and a GitHub
security advisory is published, crediting you unless you'd rather not be named.

## Release integrity

Every version on npm is published from this repository's GitHub Actions workflow through npm
trusted publishing, with [provenance](https://docs.npmjs.com/generating-provenance-statements)
attached. You can check a version with `npm audit signatures`.
