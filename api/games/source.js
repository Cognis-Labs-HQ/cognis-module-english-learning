import { buildLibraryGames } from "./library.js";
import { loadGameTitles } from "./titles.js";

export function registerLibraryGameSource(ctx, library, resolveTitle) {
    if (typeof library.readPracticeContent !== "function") return;
    const titles = resolveTitle ?? loadGameTitles();
    const capability = "study-language-en:gameSource";
    const flow = "study-language-en:readLibraryGames";
    let active = true;
    const verifyActive = () => {
        if (!active) throw new Error("study_language_games_unavailable");
    };
    const read = async (actor) => {
        verifyActive();
        const principal = Object.freeze({
            accountId: actor?.accountId,
            role: actor?.role,
        });
        const result = await ctx.flow.run(flow, principal);
        verifyActive();
        return result.data.result;
    };

    ctx.registerFlow({ id: flow, stages: ["readContent", "buildGames"] });
    if (
        !ctx.flow.extend(
            flow,
            "readContent",
            { id: flow + ":read" },
            async ({ input, data }) => {
                verifyActive();
                data.content = await library.readPracticeContent(
                    input,
                    "english",
                );
            },
        )
    )
        throw new Error("study_language_game_flow_conflict");
    if (
        !ctx.flow.extend(
            flow,
            "buildGames",
            { id: flow + ":build" },
            ({ data }) => {
                verifyActive();
                data.result = buildLibraryGames(data.content, titles);
                delete data.content;
            },
        )
    )
        throw new Error("study_language_game_flow_conflict");
    ctx.getCapability("system:contracts").define(capability, {
        version: 1,
        kind: "object",
        members: { read: "function" },
        description: "English practice games from accessible Study content",
    });
    ctx.contributePublicCapability(capability, { read });
    return () => {
        active = false;
    };
}
