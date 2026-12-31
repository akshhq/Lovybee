// Reviewed local discovery snapshot. A changed catalogue requires a fresh review.
export const catalogueDigest = "d9027d907e0300dac66c08572b2c5a2319e05facecd74503855f55f5d3fc7ef0";

export function requireCatalogueApproval(env, digest, approval = "yes") {
  if (env.NEXT_PUBLIC_SITE_URL !== "https://lovybee.com" ||
      env.LB_DOMAIN_VALIDATED !== "yes" || env.LB_INDEX_APPROVED !== approval ||
      env.LB_RELEASE_APPROVED !== "yes" || digest !== catalogueDigest)
    throw Error("Catalogue indexing requires the approved domain, release, indexing and snapshot.");
  if (Object.keys(env).some(key => key.startsWith("NEXT_PUBLIC_WOO_") && env[key]) ||
      env.NEXT_PUBLIC_BASE_PATH || env.LB_HANDOFF_APPROVED || env.LB_VALIDATED_SNAPSHOT ||
      env.LB_VALIDATED_CONTACT || env.LB_PRODUCTION_CONTACT || env.LB_STAGING_CONTACT)
    throw Error("Catalogue indexing cannot use a Woo connection, handoff, base path or form endpoint.");
}
