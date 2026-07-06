// Shared input contract for volunteer registration. lastName and loraId are
// genuinely optional — the frontend sends `undefined` (not "") for blanks so
// these map cleanly to NULL / "skip device link" respectively.
export type RegistrantType = "defib_with_lora" | "defib_without_lora" | "lora_only";

export interface CreateUserInput {
  firstName: string;
  lastName?: string;
  mobilePhone: string;
  loraId?: string;
  registrantType?: RegistrantType;
}
