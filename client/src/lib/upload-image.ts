import type { CloudinaryUploadSignature } from "@/lib/graphql/operations/auth";

type CloudinaryUploadResponse = {
  secure_url?: string;
  public_id?: string;
  error?: { message?: string };
};

export async function uploadImageToCloudinary(
  file: File,
  signature: CloudinaryUploadSignature,
): Promise<{ secureUrl: string; publicId: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signature.apiKey);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("public_id", signature.publicId);
  formData.append("signature", signature.signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/${signature.resourceType}/upload`,
    { method: "POST", body: formData },
  );
  const result = (await response.json()) as CloudinaryUploadResponse;

  if (!response.ok || !result.secure_url || !result.public_id) {
    throw new Error(result.error?.message || "Image upload failed. Please try again.");
  }

  return { secureUrl: result.secure_url, publicId: result.public_id };
}
