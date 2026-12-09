"use client";

import Image from "next/image";
import { ImagePlus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { ActivityCategory } from "@/lib/graphql/operations/activities";
import type { ActivityCreationFormValues } from "@/lib/activity-creation-validation";
import { activityCreationSchema } from "@/lib/activity-creation-validation";

type ActivityCreationStep = 1 | 2 | 3;

type ActivityCreationStepsProps = {
  step: ActivityCreationStep;
  categories: ActivityCategory[];
  categoriesLoading: boolean;
  categoriesError: boolean;
  onRetryCategories: () => void;
  disabled: boolean;
  onCoverFileChange: (file: File | null) => void;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p className="edit-profile-field-error" id={id} role="alert">
      {message}
    </p>
  ) : null;
}

function StepHeading({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  return (
    <div className="host-step-heading">
      <h2 className="type-heading" id={id}>
        {title}
      </h2>
      <p>{description}</p>
    </div>
  );
}

function ActivityDetailsStep({
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  disabled,
}: Omit<ActivityCreationStepsProps, "step">) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ActivityCreationFormValues>();

  return (
    <div aria-labelledby="activity-details-heading" className="host-form-step">
      <StepHeading
        description="Tell people what your activity is about."
        id="activity-details-heading"
        title="Activity details"
      />
      <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
        <div className="edit-profile-fields">
          <div className="edit-profile-field">
            <label htmlFor="title">Activity title</label>
            <div className="edit-profile-field-content">
              <input
                {...register("title")}
                aria-describedby={errors.title ? "title-error" : undefined}
                aria-invalid={Boolean(errors.title)}
                className="edit-profile-control"
                id="title"
                maxLength={100}
                placeholder="Give your activity a title"
                required
              />
              <FieldError id="title-error" message={errors.title?.message} />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="description">Description</label>
            <div className="edit-profile-field-content">
              <textarea
                {...register("description")}
                aria-describedby={
                  errors.description ? "description-error" : undefined
                }
                aria-invalid={Boolean(errors.description)}
                className="edit-profile-control edit-profile-bio-control"
                id="description"
                maxLength={5000}
                placeholder="Share what participants can expect"
                required
                rows={4}
              />
              <FieldError
                id="description-error"
                message={errors.description?.message}
              />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="categoryId">Category</label>
            <div className="edit-profile-field-content">
              <select
                {...register("categoryId")}
                aria-describedby={
                  errors.categoryId ? "category-error" : undefined
                }
                aria-invalid={Boolean(errors.categoryId)}
                className="edit-profile-control"
                id="categoryId"
                required
              >
                <option value="">
                  {categoriesLoading ? "Loading categories…" : "Choose a category"}
                </option>
                {categories.map((category) => (
                  <option
                    disabled={!category.isActive}
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                    {!category.isActive ? " (Unavailable; choose another)" : ""}
                  </option>
                ))}
              </select>
              <FieldError
                id="category-error"
                message={errors.categoryId?.message}
              />
              {categoriesError ? (
                <div className="flex flex-wrap items-center gap-2" role="alert">
                  <p className="edit-profile-field-error">
                    We couldn’t load activity categories.
                  </p>
                  <button
                    className="text-sm font-semibold underline"
                    onClick={onRetryCategories}
                    type="button"
                  >
                    Try again
                  </button>
                </div>
              ) : categories.length === 0 && !categoriesLoading ? (
                <p className="text-sm text-[var(--color-secondary-text)]">
                  No activity categories are available right now.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  );
}

function LocationTimingStep({ disabled }: { disabled: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ActivityCreationFormValues>();

  return (
    <div aria-labelledby="activity-location-heading" className="host-form-step">
      <StepHeading
        description="Add where and when your activity will take place."
        id="activity-location-heading"
        title="Location & timing"
      />
      <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
        <div className="edit-profile-fields">
          <div className="edit-profile-field">
            <label htmlFor="locationName">Location name</label>
            <div className="edit-profile-field-content">
              <input
                {...register("locationName")}
                aria-describedby={
                  errors.locationName ? "location-name-error" : undefined
                }
                aria-invalid={Boolean(errors.locationName)}
                className="edit-profile-control"
                id="locationName"
                maxLength={150}
                placeholder="Name of the venue"
                required
              />
              <FieldError
                id="location-name-error"
                message={errors.locationName?.message}
              />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="address">Address</label>
            <div className="edit-profile-field-content">
              <input
                {...register("address")}
                aria-describedby={errors.address ? "address-error" : undefined}
                aria-invalid={Boolean(errors.address)}
                className="edit-profile-control"
                id="address"
                maxLength={500}
                placeholder="Street address (optional)"
              />
              <FieldError id="address-error" message={errors.address?.message} />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="startsAt">Start date and time</label>
            <div className="edit-profile-field-content">
              <input
                {...register("startsAt")}
                aria-describedby={
                  errors.startsAt ? "starts-at-error" : undefined
                }
                aria-invalid={Boolean(errors.startsAt)}
                className="edit-profile-control"
                id="startsAt"
                required
                type="datetime-local"
              />
              <FieldError
                id="starts-at-error"
                message={errors.startsAt?.message}
              />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="endsAt">End date and time</label>
            <div className="edit-profile-field-content">
              <input
                {...register("endsAt")}
                aria-describedby={errors.endsAt ? "ends-at-error" : undefined}
                aria-invalid={Boolean(errors.endsAt)}
                className="edit-profile-control"
                id="endsAt"
                type="datetime-local"
              />
              <FieldError
                id="ends-at-error"
                message={errors.endsAt?.message}
              />
            </div>
          </div>

          <div className="edit-profile-field">
            <label htmlFor="capacity">Maximum participants</label>
            <div className="edit-profile-field-content">
              <input
                {...register("capacity", { valueAsNumber: true })}
                aria-describedby={
                  errors.capacity ? "capacity-error" : undefined
                }
                aria-invalid={Boolean(errors.capacity)}
                className="edit-profile-control"
                id="capacity"
                max={2_147_483_647}
                min={1}
                required
                step={1}
                type="number"
              />
              <FieldError
                id="capacity-error"
                message={errors.capacity?.message}
              />
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  );
}

function CoverImageStep({ disabled, onCoverFileChange }: { disabled: boolean; onCoverFileChange: (file: File | null) => void }) {
  const {
    register,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<ActivityCreationFormValues>();
  const [localImagePreview, setLocalImagePreview] = useState<string | null>(
    null,
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const coverImageUrl = useWatch({ control, name: "coverImage" });
  const coverImageRegistration = register("coverImage");
  const isCoverImageUrlValid =
    activityCreationSchema.shape.coverImage.safeParse(coverImageUrl).success;
  const imagePreview =
    localImagePreview ??
    (coverImageUrl.trim() && isCoverImageUrlValid ? coverImageUrl : null);

  useEffect(() => {
    if (!localImagePreview) return;
    return () => URL.revokeObjectURL(localImagePreview);
  }, [localImagePreview]);

  function chooseLocalImage(file: File | undefined) {
    setImageError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Choose an image smaller than 5 MB.");
      return;
    }

    onCoverFileChange(file);
    setLocalImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setLocalImagePreview(null);
    onCoverFileChange(null);
    setImageError(null);
    setValue("coverImage", "", { shouldDirty: true, shouldValidate: true });
    clearErrors("coverImage");
  }

  return (
    <div aria-labelledby="activity-cover-image-heading" className="host-form-step">
      <StepHeading
        description="Choose an image to represent your activity."
        id="activity-cover-image-heading"
        title="Cover image"
      />
      <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
        <section
          aria-labelledby="activity-cover-preview-heading"
          className="edit-profile-photo"
        >
          <div
            aria-label={
              imagePreview
                ? "Selected activity cover image preview"
                : "No activity cover image selected"
            }
            className="edit-profile-photo-preview"
            role="img"
            style={{
              aspectRatio: "16 / 9",
              borderRadius: "0.75rem",
              height: "auto",
              maxWidth: "100%",
              width: "560px",
            }}
          >
            {imagePreview ? (
              <Image
                alt=""
                className="my-profile-avatar-image"
                height={315}
                src={imagePreview}
                unoptimized
                width={560}
              />
            ) : (
              <span aria-hidden="true">No image selected</span>
            )}
          </div>
          <div className="edit-profile-photo-details">
            <h3 className="type-heading" id="activity-cover-preview-heading">
              Activity cover
            </h3>
            <p>
              Choose an image from your device. It will upload securely when you save the activity.
            </p>
            <div className="edit-profile-photo-actions">
              <input
                accept="image/*"
                className="edit-profile-file-input"
                onChange={(event) => {
                  chooseLocalImage(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
                ref={imageInputRef}
                tabIndex={-1}
                type="file"
              />
              <button
                className="ui-button ui-button-secondary"
                onClick={() => imageInputRef.current?.click()}
                type="button"
              >
                <ImagePlus aria-hidden="true" size={17} />
                {imagePreview ? "Change image" : "Choose image"}
              </button>
              {imagePreview && (
                <button
                  className="edit-profile-photo-reset"
                  onClick={removeImage}
                  type="button"
                >
                  <RotateCcw aria-hidden="true" size={15} />
                  Remove image
                </button>
              )}
            </div>
            {imageError && (
              <p className="edit-profile-field-error" role="alert">
                {imageError}
              </p>
            )}
          </div>
        </section>

        <div className="edit-profile-fields">
          <div className="edit-profile-field">
            <label htmlFor="coverImage">Cover image URL</label>
            <div className="edit-profile-field-content">
              <input
                {...coverImageRegistration}
                aria-describedby={
                  errors.coverImage
                    ? "cover-image-error"
                    : "cover-image-hint"
                }
                aria-invalid={Boolean(errors.coverImage)}
                className="edit-profile-control"
                id="coverImage"
                inputMode="url"
                onChange={(event) => {
                  coverImageRegistration.onChange(event);
                  onCoverFileChange(null);
                  setLocalImagePreview(null);
                }}
                placeholder="https://example.com/image.jpg"
                type="url"
              />
              {errors.coverImage ? (
                <FieldError
                  id="cover-image-error"
                  message={errors.coverImage.message}
                />
              ) : (
                <p
                  className="text-sm text-[var(--color-secondary-text)]"
                  id="cover-image-hint"
                >
                  Or paste an existing hosted image URL.
                </p>
              )}
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  );
}

export default function ActivityCreationSteps(
  props: ActivityCreationStepsProps,
) {
  const { step } = props;

  return (
    <>
      <div hidden={step !== 1}>
        <ActivityDetailsStep {...props} />
      </div>
      <div hidden={step !== 2}>
        <LocationTimingStep disabled={props.disabled} />
      </div>
      <div hidden={step !== 3}>
        <CoverImageStep disabled={props.disabled} onCoverFileChange={props.onCoverFileChange} />
      </div>
    </>
  );
}
