export type CampaignConfigError =
  | { readonly _tag: 'MissingTargetSite' }
  | { readonly _tag: 'MissingService' }
  | { readonly _tag: 'InvalidRadius' }
  | { readonly _tag: 'InvalidBudget' }
  | { readonly _tag: 'NoSegmentsSelected' }
  | { readonly _tag: 'InvalidVariantCount' }
  | { readonly _tag: 'InvalidUrlTemplate' }

export type AbReviewError =
  | { readonly _tag: 'CampaignNotFound' }
  | { readonly _tag: 'WrongStatus' }
  | { readonly _tag: 'EmptyCreativeField'; readonly field: string }
  | { readonly _tag: 'EmptyAdsRow'; readonly variantId: string; readonly rowId: string }

export type CommandRejected = {
  readonly _tag: 'SendValidationRejected'
}

export function isCampaignConfigError(
  e: unknown,
): e is CampaignConfigError {
  return (
    typeof e === 'object' &&
    e !== null &&
    '_tag' in e &&
    typeof (e as { _tag: string })._tag === 'string' &&
    [
      'MissingTargetSite',
      'MissingService',
      'InvalidRadius',
      'InvalidBudget',
      'NoSegmentsSelected',
      'InvalidVariantCount',
      'InvalidUrlTemplate',
    ].includes((e as { _tag: string })._tag)
  )
}

export function isAbReviewError(e: unknown): e is AbReviewError {
  return (
    typeof e === 'object' &&
    e !== null &&
    '_tag' in e &&
    typeof (e as { _tag: string })._tag === 'string' &&
    [
      'CampaignNotFound',
      'WrongStatus',
      'EmptyCreativeField',
      'EmptyAdsRow',
    ].includes((e as { _tag: string })._tag)
  )
}
