import { createHash, randomUUID } from "node:crypto";
import { GraphQLError } from "graphql";
import type { AuthenticatedUser } from "../../context.js";

export type ImageUploadPurpose = "PROFILE_IMAGE" | "ACTIVITY_COVER";

export type CloudinaryUploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  publicId: string;
  signature: string;
  resourceType: "image";
};

const getCloudinaryConfig = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new GraphQLError("Image uploads are not configured.", {
      extensions: { code: "INTERNAL_SERVER_ERROR" },
    });
  }

  return { cloudName, apiKey, apiSecret };
};

export const createImageUploadSignature = (
  user: AuthenticatedUser,
  purpose: ImageUploadPurpose,
): CloudinaryUploadSignature => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = purpose === "PROFILE_IMAGE" ? "users" : "activities";
  const publicId = "huddle/" + folder + "/" + user.id + "/" + randomUUID();

  // Cloudinary signs alphabetically sorted key=value pairs followed by the API secret.
  const parametersToSign = { public_id: publicId, timestamp };
  const signaturePayload = Object.entries(parametersToSign)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => key + "=" + value)
    .join("&");

  const signature = createHash("sha1")
    .update(signaturePayload + apiSecret)
    .digest("hex");

  return { cloudName, apiKey, timestamp, publicId, signature, resourceType: "image" };
};