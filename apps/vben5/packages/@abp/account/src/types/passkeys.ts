interface IdentityUserPasskeyDto {
  createdAt: string;
  credentialId: string;
  isBackupEligible: boolean;
  isBackedUp: boolean;
  isUserVerified: boolean;
  name?: string;
  signCount: number;
  transports: string[];
}

interface CreateIdentityUserPasskeyDto {
  attestationObject: string;
  clientDataJson: string;
  credentialId: string;
  isBackupEligible: boolean;
  isBackedUp: boolean;
  isUserVerified: boolean;
  name?: string;
  publicKey: string;
  transports: string[];
}

interface UpdateIdentityUserPasskeyDto {
  name: string;
}

interface PasskeyCreationOptionsDto {
  optionsJson: string;
  state: string;
}

interface PasskeyRegistrationInput {
  credential: unknown;
  name?: string;
  state: string;
}

export type {
  CreateIdentityUserPasskeyDto,
  IdentityUserPasskeyDto,
  PasskeyCreationOptionsDto,
  PasskeyRegistrationInput,
  UpdateIdentityUserPasskeyDto,
};
