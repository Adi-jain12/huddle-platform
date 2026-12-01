import { SetContextLink } from "@apollo/client/link/context";
import { tokenManager } from "@/lib/apollo/token-manager";

export function createAuthLink() {
  return new SetContextLink((previousContext) => {
    const headers = { ...previousContext.headers };
    const accessToken = tokenManager.getAccessToken();

    if (accessToken) {
      headers.authorization = `Bearer ${accessToken}`;
    } else {
      delete headers.authorization;
    }

    return { headers };
  });
}
