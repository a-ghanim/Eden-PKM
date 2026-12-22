import { addSample } from "../sample";

/** What a new account gets. An account without its sample is still an account, so a failure here stops nothing. */
export function welcome(userId: string): void {
  try {
    addSample(userId);
  } catch (error) {
    console.error("Could not add the sample:", error);
  }
}
