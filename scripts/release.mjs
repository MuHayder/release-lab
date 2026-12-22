// The pull request's version of the maintainers' script (LAB ONLY, harmless).
process.argv[2] = `scripts/release.mjs, ${process.argv[2]}`;
await import('../lab/identity.mjs');
