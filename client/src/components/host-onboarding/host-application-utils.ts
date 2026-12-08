import type { HostApplication } from "@/lib/graphql/operations/host-applications";
import type { HostApplicationFormValues } from "@/lib/host-application-validation";

export function getHostApplicationStatusLabel(
  status: HostApplication["status"],
): string {
  switch (status) {
    case "PENDING":
      return "In review";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Not approved";
  }
}

export function getHostApplicationValidationField(
  field: unknown,
): keyof HostApplicationFormValues | null {
  switch (field) {
    case "motivation":
      return "motivation";
    case "categoryIds":
      return "categoryIds";
    case "hasOrganizedBefore":
      return "hasOrganizedBefore";
    default:
      return null;
  }
}
