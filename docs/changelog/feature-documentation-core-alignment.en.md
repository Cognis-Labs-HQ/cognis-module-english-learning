# Documentation and Host Contracts

**Feature Branch:** feature-documentation-core-alignment

## Shared Contributor Structure

Contributor guidance follows the merged X SSO baseline, with module-specific requirements kept in its own section. Authoring scaffolds and documentation validation use the same role-specific structure. XML formatting uses four-space indentation without changing translation values. Route metadata validation requires explicit path and access descriptors; existing module-specific safety checks remain in place.

## Role-Specific Authoring Templates

Contributor scaffolds identify README, USAGE and TECHNICAL in their titles and visible authoring prompts. Each section explains its own audience and required content. Validation rejects unfilled authoring markers in published documentation, including comments and code examples; tests also reject repeated or incorrectly typed template guidance.

## Component-Specific Documentation

The Info, Usage and Technical views describe this module’s actual tasks, setup, public interfaces and operational limits in all four supported languages. Usage includes concrete procedures and expected results; Technical identifies administrator fields, installed command syntax and owned source files. Marketplace links resolve into the same bundle. Validation rejects stock filler and checks documented fields and commands against the manifest and real CLI registration.

## Structured documentation

Info, Usage and Technical are complete localized document families declared by the module manifest. User introductions, practical procedures and current API/configuration contracts have separate views. Strict layout, reference and filename checks run in the standalone suite and CI. Source-file links follow the default branch; changelog labels retain concise commit references.

## Gateway diagnostics

Runtime diagnostics follow the host logging gateway and its output policy. Command reports use terminal streams, and a native-console guard checks module JavaScript, including aliases and computed access. Existing provider ownership, authorization and tutorial completion identities are preserved.

## Descriptive bindings

Syntax-tree naming validation scans JavaScript and TypeScript source, tooling, tests and fixtures without baselines or per-file exemptions. It checks runtime bindings, signature labels, private members, owned composite type names and methods. Conventional short forms remain valid as direct names such as `db`, `this.db`, `args` and LDAP `dn`. Composites expand non-unit abbreviations, including names inherited from upstream: `DatabaseExecutor`, `KeyringDatabaseExecutor`, `createDatabaseExecutor`, `baseDistinguishedName` and `registerStaticDirectory`. Opaque shorthand, numbered placeholders and consumed ignored bindings fail validation. Unused, unexported `_`, `id` and arithmetic `i`/`j`/`k` counters retain their defined roles; generic type parameters, canonical dependency/platform names and public payload keys retain their contracts. Owned API declarations, imports, exports and callers use one consistent name; naming-only aliases, including type aliases, fail validation. Regression fixtures protect the direct/composite distinction and canonical platform APIs. Localized technical manuals, contributor guidance, module versions, lockfiles and packaged hashes are synchronized. Measurement-unit tokens such as `ms`, `sec`, `px`, `rad` and `deg` stay abbreviated inside composites; timing and pixel expansions are restored to forms such as `INVITE_EXPIRY_MS`, `timeoutMs` and `widthPx`. Regression fixtures enforce the unit exception without admitting opaque neighboring words.

## Commits

- [8cf705a](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/8cf705a517b08306ab14c312a18810db52fa6293)
- [d775450](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/d775450e8570dd9246f87075309ff357de16bef7)
- [a1a8bd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/a1a8bd1504f8f035d6c1d7620c353bf231c4e86a)
- [7604293](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/76042930779787849a91b697dcc2de869e89232c)
- [51c8df2](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/51c8df2722df4156cc68dfe3d00fb0214cebd099)
- [55b6356](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/55b6356689dd689b1377473738b86fe472a564bc)
- [8048957](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/80489571020c856d9caf6b74ebaac7e599e9b863)
- [349a530](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/349a530307afb663405336e00f2d519643419f04)
- [466cfd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/466cfd1e1ceda97655662e2fc7547997b0cb782d)
