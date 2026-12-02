import { documentTypes } from "./documents";
import { objectTypes } from "./objects";

export const schemaTypes = [...objectTypes, ...documentTypes];

/** Document types that exist exactly once. */
export const singletonTypes = new Set(["siteSettings"]);
