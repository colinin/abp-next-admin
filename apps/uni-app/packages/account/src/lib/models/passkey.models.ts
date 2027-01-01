export interface AbpCreateIdentityUserPasskeyDto {
  credentialId: string
  publicKey: string
  attestationObject: string
  clientDataJson: string
  name?: string
  transports: string[]
  isUserVerified: boolean
  isBackupEligible: boolean
  isBackedUp: boolean
}

export interface AbpUpdateIdentityUserPasskeyDto {
  name: string
}

export interface AbpIdentityUserPasskeyDto {
  credentialId: string
  name?: string
  createdAt: string
  signCount: number
  transports: string[]
  isUserVerified: boolean
  isBackupEligible: boolean
  isBackedUp: boolean
}

export interface AbpPasskeyCreationOptionsDto {
  optionsJson: string
  state: string
}

export interface AbpPasskeyRegistrationInput {
  state: string
  /** WebAuthn 凭据 JSON；不包含任何 DOM/WebAuthn 调用。 */
  credential: unknown
  name?: string
}
