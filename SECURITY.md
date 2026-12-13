# Security policy

Icons are loaded straight into web pages, so an unsafe SVG is a cross-site scripting risk.
Every SVG is checked in CI for scripts, event handlers, external references and embedded
content, and is re-written by the build before it is published.

If you find a file or package that could execute code, load remote content, or otherwise put
users at risk, please report it privately through
[GitHub security advisories](https://github.com/codavaio/codava-payment-icons/security/advisories/new)
or by email to **security@codava.io**. Please do not open a public issue.

We acknowledge reports within 3 business days and publish a fixed release as soon as the
issue is confirmed. Only the latest major version receives fixes.
