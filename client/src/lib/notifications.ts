import { getNetworkErrorMessage } from "@/lib/graphql/errors";
import { toast } from "sonner";

export function notifySuccess(message: string) {
  toast.success(message, { duration: 3500 });
}

export function notifyError(error: unknown, fallback: string) {
  console.error("Huddle operation failed.", error);
  toast.error(getNetworkErrorMessage(error, fallback), { duration: 5500 });
}
