export interface KeyBundleDto {
  publicIdentityKey: string
  signedPreKey: string
  oneTimePreKey?: string | null
}
