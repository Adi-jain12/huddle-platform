"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ImagePlus, RotateCcw } from "lucide-react";
import ExploreHeader from "@/components/explore/explore-header";
import {
  getRequestErrorMessage,
  isUnauthenticatedError,
} from "@/lib/graphql/errors";
import {
  ME,
  UPDATE_MY_PROFILE,
  CREATE_IMAGE_UPLOAD_SIGNATURE,
  type MyProfileData,
} from "@/lib/graphql/operations/auth";
import {
  editProfileSchema,
  type EditProfileFormValues,
} from "@/lib/profile-validation";
import { useAuthContext } from "@/providers/auth-provider";
import { personInitials } from "@/utils/format.utils";
import { uploadImageToCloudinary } from "@/lib/upload-image";

const profileFields = ["name", "bio", "location"] as const;

function ProfileState({
  error,
  onRetry,
}: {
  error?: boolean;
  onRetry?: () => void;
}) {
  return (
    <div
      className={`my-activities-state${error ? " my-activities-error" : ""}`}
      role={error ? "alert" : "status"}
    >
      {error ? (
        <h2>We couldn’t load your profile.</h2>
      ) : (
        <>
          <span aria-hidden="true" className="auth-spinner" />
          <span className="sr-only">Loading</span>
        </>
      )}
      {error && <p>Please check your connection and try again.</p>}
      {onRetry && (
        <button
          className="ui-button ui-button-secondary"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default function EditProfilePage() {
  const router = useRouter();
  const {
    status: authStatus,
    clearAuthentication,
    updateAuthenticatedUserName,
  } = useAuthContext();
  const {
    data,
    loading: profileLoading,
    error: profileError,
    refetch,
  } = useQuery(ME, {
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });
  const [updateProfile, { loading: submitting }] =
    useMutation(UPDATE_MY_PROFILE);
  const [createUploadSignature] = useMutation(CREATE_IMAGE_UPLOAD_SIGNATURE);
  const [saving, setSaving] = useState(false);
  const [localPhotoPreview, setLocalPhotoPreview] = useState<string | null>(
    null,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: "",
      bio: "",
      location: "",
    },
  });
  const isBusy = submitting || isSubmitting || saving;

  useEffect(() => {
    if (!localPhotoPreview) return;
    return () => URL.revokeObjectURL(localPhotoPreview);
  }, [localPhotoPreview]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      const query = new URLSearchParams({ returnTo: "/profile/edit" });
      router.replace(`/login?${query.toString()}`);
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (isUnauthenticatedError(profileError)) clearAuthentication();
  }, [clearAuthentication, profileError]);

  useEffect(() => {
    if (!data?.me) return;
    reset({
      name: data.me.name,
      bio: data.me.bio ?? "",
      location: data.me.location ?? "",
    });
  }, [data?.me, reset]);

  async function submitProfile(values: EditProfileFormValues) {
    if (isBusy) return;
    setSaving(true);
    clearErrors("root.server");

    try {
      let profileImage = data?.me?.profileImage ?? null;
      if (selectedPhotoFile) {
        const { data: signatureData } = await createUploadSignature({
          variables: { purpose: "PROFILE_IMAGE" },
        });
        if (!signatureData?.createImageUploadSignature) {
          throw new Error("Could not authorize the image upload.");
        }
        const uploaded = await uploadImageToCloudinary(
          selectedPhotoFile,
          signatureData.createImageUploadSignature,
        );
        profileImage = uploaded.secureUrl;
      }

      const { data: result } = await updateProfile({
        variables: {
          input: {
            name: values.name.trim(),
            bio: values.bio.trim() || null,
            location: values.location.trim() || null,
            profileImage,
          },
        },
        update(cache, { data: mutationData }) {
          if (mutationData?.updateMyProfile) {
            cache.writeQuery<MyProfileData>({
              query: ME,
              data: { me: mutationData.updateMyProfile },
            });
          }
        },
      });

      if (!result?.updateMyProfile) {
        throw new Error("The server returned no updated profile.");
      }

      updateAuthenticatedUserName(result.updateMyProfile.name);
      router.replace("/profile");
    } catch (requestError) {
      let hasFieldErrors = false;
      if (CombinedGraphQLErrors.is(requestError)) {
        for (const graphQLError of requestError.errors) {
          const fieldErrors = graphQLError.extensions?.errors;
          if (typeof fieldErrors !== "object" || fieldErrors === null) continue;
          const profileFieldErrors = fieldErrors as Record<string, unknown>;

          for (const field of profileFields) {
            const messages = profileFieldErrors[field];
            if (Array.isArray(messages) && typeof messages[0] === "string") {
              setError(field, { message: messages[0] });
              hasFieldErrors = true;
            }
          }
        }
      }

      if (!hasFieldErrors) {
        setError("root.server", {
          message: getRequestErrorMessage(
            requestError,
            "We couldn't save your profile. Try again.",
          ),
        });
      }
    } finally {
      setSaving(false);
    }
  }

  function chooseLocalPhoto(file: File | undefined) {
    setPhotoError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Choose an image smaller than 5 MB.");
      return;
    }

    setSelectedPhotoFile(file);
    setLocalPhotoPreview(URL.createObjectURL(file));
  }

  const profile = data?.me;

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="my-profile-content">
          <header className="my-activities-intro">
            <p className="eyebrow">YOUR HUDDLE ACCOUNT</p>
            <h1 className="type-display">Edit Profile</h1>
            <p>Update how you appear to the Huddle community.</p>
          </header>

          {authStatus === "loading" ? (
            <ProfileState />
          ) : authStatus === "unauthenticated" ? (
            <ProfileState />
          ) : profileLoading ? (
            <ProfileState />
          ) : profileError || !profile ? (
            <ProfileState
              error
              onRetry={() => {
                void refetch();
              }}
            />
          ) : (
            <form
              className="edit-profile-form ui-card"
              noValidate
              onSubmit={handleSubmit(submitProfile)}
            >
              <section aria-labelledby="edit-profile-photo-heading" className="edit-profile-photo">
                <div
                  aria-label={
                    localPhotoPreview
                      ? "Selected local profile photo preview"
                      : `${profile.name}'s profile picture`
                  }
                  className="edit-profile-photo-preview"
                  role="img"
                >
                  {localPhotoPreview || profile.profileImage ? (
                    <Image
                      alt=""
                      className="my-profile-avatar-image"
                      height={112}
                      src={localPhotoPreview ?? profile.profileImage!}
                      unoptimized
                      width={112}
                    />
                  ) : (
                    <span aria-hidden="true">{personInitials(profile.name, "U")}</span>
                  )}
                </div>
                <div className="edit-profile-photo-details">
                  <h2 className="type-heading" id="edit-profile-photo-heading">
                    Profile photo
                  </h2>
                  <p>
                    Your photo will upload securely when you save your profile.
                  </p>
                  <div className="edit-profile-photo-actions">
                    <input
                      accept="image/*"
                      className="edit-profile-file-input"
                      onChange={(event) => {
                        chooseLocalPhoto(event.currentTarget.files?.[0]);
                        event.currentTarget.value = "";
                      }}
                      ref={photoInputRef}
                      tabIndex={-1}
                      type="file"
                    />
                    <button
                      className="ui-button ui-button-secondary"
                      onClick={() => photoInputRef.current?.click()}
                      type="button"
                    >
                      <ImagePlus aria-hidden="true" size={17} />
                      Choose photo
                    </button>
                    {localPhotoPreview && (
                      <button
                        className="edit-profile-photo-reset"
                        onClick={() => {
                          setLocalPhotoPreview(null);
                          setSelectedPhotoFile(null);
                          setPhotoError(null);
                        }}
                        type="button"
                      >
                        <RotateCcw aria-hidden="true" size={15} />
                        Use current photo
                      </button>
                    )}
                  </div>
                  {photoError && (
                    <p className="edit-profile-field-error" role="alert">
                      {photoError}
                    </p>
                  )}
                </div>
              </section>

              <div className="edit-profile-fields">
                <div className="edit-profile-field">
                  <label htmlFor="profile-name">Name</label>
                  <div className="edit-profile-field-content">
                    <input
                      {...register("name")}
                      aria-describedby={errors.name ? "profile-name-error" : undefined}
                      aria-invalid={Boolean(errors.name)}
                      autoComplete="name"
                      className="edit-profile-control"
                      id="profile-name"
                      maxLength={80}
                      placeholder="Your name"
                      required
                    />
                    {errors.name && (
                      <p className="edit-profile-field-error" id="profile-name-error">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="edit-profile-field">
                  <label htmlFor="profile-bio">Bio</label>
                  <div className="edit-profile-field-content">
                    <textarea
                      {...register("bio")}
                      className="edit-profile-control edit-profile-bio-control"
                      id="profile-bio"
                      maxLength={500}
                      placeholder="A little about you…"
                      rows={3}
                    />
                    {errors.bio && (
                      <p className="edit-profile-field-error" role="alert">
                        {errors.bio.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="edit-profile-field">
                  <label htmlFor="profile-location">Location</label>
                  <div className="edit-profile-field-content">
                    <input
                      {...register("location")}
                      aria-invalid={Boolean(errors.location)}
                      autoComplete="address-level2"
                      className="edit-profile-control"
                      id="profile-location"
                      maxLength={120}
                      placeholder="Ahmedabad, Gujarat"
                    />
                    {errors.location && (
                      <p className="edit-profile-field-error" role="alert">
                        {errors.location.message}
                      </p>
                    )}
                  </div>
                </div>

              </div>

              {errors.root?.server?.message && (
                <p className="edit-profile-server-error" role="alert">
                  {errors.root.server.message}
                </p>
              )}

              <div className="edit-profile-actions">
                <Link
                  className="ui-button ui-button-secondary"
                  href="/profile"
                  aria-disabled={isBusy}
                  tabIndex={isBusy ? -1 : undefined}
                >
                  Cancel
                </Link>
                <button
                  className="edit-profile-submit ui-button ui-button-primary ui-button-standard"
                  disabled={isBusy}
                  aria-busy={isBusy}
                  type="submit"
                >
                  {isBusy && (
                    <span aria-hidden="true" className="auth-spinner" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
