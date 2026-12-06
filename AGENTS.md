# Agent instructions

Everyday work starts from current `dev` on a short-lived branch and reaches `dev` through a pull request. Release pull requests alone target `main`, and releases are tagged on `main` as `vMAJOR.MINOR.PATCH`. See [CONTRIBUTING.md](CONTRIBUTING.md).

The product specification is [docs/spec.md](docs/spec.md). This repository is public: never commit credentials, customer data or nursery records.

**Documentation and AI assistant release rule:** Every pull request that changes screens, navigation, workflows, settings, APIs or operational rules must update external user/setup docs (`docs/index.md`, `docs/usage/`, `docs/setup/`, `README.md`), internal documentation (`docs/spec.md`, `web/src/lib/helpCopy.ts`) and Ask Hortiplanner's product model, embedded documentation and tools (`src/Hortiplanner.Api/Assistant/`) in the same change. Every release pull request (`dev` to `main`) and release tag (`vMAJOR.MINOR.PATCH`) must verify that all external docs, internal docs and Ask Hortiplanner accurately reflect the full release before merge.

Words on screen are whole, natural sentences in plain UK English, and every action is a styled button: see "Words on screen" and "Buttons and links" in [CONTRIBUTING.md](CONTRIBUTING.md).
