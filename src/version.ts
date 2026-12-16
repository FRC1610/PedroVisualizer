/**
 * This build's version, from `version` in package.json (27248.<year>.<release>).
 * Not the project file format version: that is PROJECT_VERSION in io/project.ts.
 */
export const APP_VERSION: string = __APP_VERSION__;

/** How this build names itself next to "Pedro Pathing Visualizer". */
export const BUILD_NAME = "Blackwater Custom Build";

/** The project this build is forked from. */
export const SOURCE_REPO_URL = "https://github.com/Pedro-Pathing/Visualizer";

/** This build's own repository. */
export const BUILD_REPO_URL = "https://github.com/FRC1610/PedroVisualizer";

/** Pedro Pathing's own guide to its pathing API. */
export const PEDRO_PATHING_DOCS_URL = "https://pedropathing.com/docs/pathing";

/** This build's guide to building paths, on GitHub. */
export const HOW_TO_BUILD_PATHS_URL = `${BUILD_REPO_URL}/blob/main/docs/how-to-build-paths.md`;
