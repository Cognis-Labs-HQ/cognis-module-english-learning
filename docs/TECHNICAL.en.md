# Technical Reference

The English pack contributes language content, dictionary enrichment, writing patterns and recordings through public Study providers.

## Interfaces

`bootstrapModule(ctx)` requires `study:library:provider` with `transformationModel: "generated"`, `ingestContentPack`, `registerLookupProvider` and `deleteContentPack`, plus `study:audio:provider`. It registers content/media lookups, ingests `data/library/` and publishes `study:language:en`. The language descriptor includes the package and starter decks; Cognis owns navigation, authorization and the learning interface.

Administrator-only `GET`, `PUT` and `DELETE /api/v1/modules/study-language-en/config` execute the module’s read, save and clear flows. PUT accepts `voiceId` as a string: empty clears the override; nonempty values contain 1–128 letters, digits, underscores or hyphens. The request body is limited to 2048 bytes. The module declares no disabled API entrypoint.

Bootstrap publishes the version-1 `study-language-en:gamePack` contract through `system:contracts` for the optional Games catalog and global search. `data/games.json` selects public transform families and rules using `source.set` and `source.rule`. After package ingestion, `study:library:provider.resolvePracticeForms("english", records)` receives the bundled words and returns canonical generated transformations. The game provider selects the published family and direct rule from these results; it does not interpret flags, overrides or suffix operations. Without the resolver, only the standalone scene riddles are published. Those are the only inline exercise pairs. All public and Library game titles (including focused titles) resolve namespaced keys from the module XML resources and are transported as localized title maps. A missing or empty non-English key falls back to English; missing English fails explicitly.

If the Library provider exposes `readPracticeContent`, bootstrap also publishes version-1 `study-language-en:gameSource` with `read(actor)`. It executes `study-language-en:readLibraryGames` with `readContent` and `buildGames` stages. The Library receives the authenticated actor and the English schema ID; it authorizes global, personal and class content and returns canonical entries and resolved transformations. No raw content is cached. `data/library-games.json` selects form families, context blanks from authored transformed word references, vocabulary and sentence meanings from linked definition records, IPA-to-spelling practice and sentence order from actual translated meanings. A context blank requires a unique exact whole-word occurrence of the resolved form. Missing, ambiguous or unplayable pairs are excluded; a deck needs at least two distinct pairs. `Personal And Class` decks use only personal and readable classroom source cards, while referenced definitions may be global. The combined Library decks prefer these cards when selecting a representative context for an answer. Personal and readable class locations alternate before global content when selecting one representative context per answer. Every eligible distinct pair is returned without an implicit deck-size limit. The provider returns only game metadata and pairs, not content selectors, class IDs or authorization data. Games obtains an authorized no-store snapshot at each new launch or restart and uses it for local browser-only solo practice without XP. It owns the boundary with shared rooms and ranked rewards; private and classroom content never enters the public pack. Study remains usable when the optional Games module or live read contract is unavailable.

Mixed grammar uses authored transformed word references across rule families without selecting a single rule. Contextual vocabulary additionally accepts untransformed word references and requires both a linked word meaning and a linked sentence translation in the selected language. Transformed words always use the canonical resolved form. Sentence-building decks also support exact typed recall of the authored sentence.

Games is an optional marketplace dependency, not an activation requirement. The language pack registers its Study providers and publishes its own game contracts independently of whether Games is installed or enabled. An enabled Games module can discover these contracts later without reloading the language pack.

## Configuration

Optional `voiceId` selects generated speech without changing bundled recording provenance. Configuration uses the module-owned `module_study_language_en_config` table through `db:executor`, survives disable/restart and is cleared on uninstall. Library schema, content manifest, starter decks and reference inventories are declared under `data/`; deployed availability comes from those inventories, not hardcoded totals in this manual.

## Behavior

### Content and relationships

`data/library/schema.json` declares `alphabet`, `composites`, `definitions`, `words`, `particles`, `sentences`. Records use stable pack-local IDs and four-language meanings. Ordered references point to real records and preserve composition order. Study owns canonical UUID resolution, schema validation, ACLs, imports, writes and generated interfaces. Language code, immutable module UUID and tutorial completion IDs are not translation keys.

Generated forms require an applicable base-card flag and resolve through the host transformation model. They are views identified by base identity and transformation path, not separately packaged cards. Unknown or inapplicable transformations reject rather than silently selecting a base form.

### Recordings and writing

`data/audio/recordings.json` declares inventory format 2. Purpose indexes in `data/audio/indexes/` reference checksummed shards in `data/audio/inventories/`; the loader verifies digests and counts before exposing audio. `data/audio/unavailable.json` records missing bundled audio. Matching uses the authored reading and transformation path; unavailable transformed audio never substitutes a base-form recording. Sentence composition reuses constituent audio. Optional `elevenlabs-tts:synthesis` is used only when configured; callers retain Study authorization.

Writing patterns preserve stroke order and per-character groups. Bundled media is served through the host’s authorized pack assets. Disabling removes lookup/audio providers and static contributions; bootstrap failure rolls back partial providers. Uninstall retains learning content unless `deleteContent` is true, in which case it calls the Library’s `deleteContentPack` contract.

### Dictionary and reference data

Free Dictionary enriches bounded English vocabulary queries through `https://api.dictionaryapi.dev/api/v2/entries/en/`. Requests time out after 15 seconds, reject redirects and validate bounded responses. Ordered readings and definitions are deduplicated and capped at ten. Open English WordNet reference shards retain their declared source and license. Cognis owns persisted query caching and refresh schedules; the module caches only immutable indexes.

### Tutorial lifetime

The language guide requires explicit enrollment and registers through `study:libraryTutorials`. The host controls targets and editor lifetimes. Discovery does not navigate; explicit launch may enter language content. Completion is persisted by the host for the account and stable tutorial ID; Back, Restart and provider removal release owned surfaces without submitting cards.

## Security

Library permissions remain authoritative even when the content pack is privileged. Queries and media must resolve within the declared provider scope. Dictionary attribution and source licenses remain attached to results; incomplete readings or meanings remain unknown rather than invented. Logs contain safe event metadata, never provider credentials, full payloads or private study content.

## Reference

Implementation and data sources below define the supported runtime contract. The host documentation describes shared rendering and persistence boundaries.

- [bootstrap.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/bootstrap.js)
- [api/routes/config/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/routes/config/index.js)
- [api/dictionary/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/dictionary/index.js)
- [data/library/schema.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/library/schema.json)
- [data/audio/recordings.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/audio/recordings.json)
- [data/reference/manifest.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/reference/manifest.json)

- [Host module and documentation standards](https://github.com/Cognis-Labs-HQ/Cognis/blob/HEAD/src/docs/standard/TECHNICAL.en.md)
