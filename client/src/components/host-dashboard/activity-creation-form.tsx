"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CREATE_IMAGE_UPLOAD_SIGNATURE } from "@/lib/graphql/operations/auth";
import { uploadImageToCloudinary } from "@/lib/upload-image";
import { FormProvider, useForm } from "react-hook-form";
import ActivityCreationSteps from "@/components/host-dashboard/activity-creation-steps";
import {
  getActivityCreationValidationField,
  activityCreationSchema,
  type ActivityCreationFormValues,
} from "@/lib/activity-creation-validation";
import {
  ACTIVITY_BY_ID,
  ACTIVITY_CATEGORIES,
  CREATE_ACTIVITY,
  MY_HOSTED_ACTIVITIES,
  UPDATE_ACTIVITY,
  type MyHostedActivitiesData,
} from "@/lib/graphql/operations/activities";
import {
  getRequestErrorMessage,
  isUnauthenticatedError,
} from "@/lib/graphql/errors";
import { useAuthContext } from "@/providers/auth-provider";
import { formatDateTimeLocalInput } from "@/utils/date.utils";

const hostedActivitiesVariables = { input: { limit: 20, offset: 0 } };
const activityStepFields: Record<
  ActivityCreationStep,
  (keyof ActivityCreationFormValues)[]
> = {
  1: ["title", "description", "categoryId"],
  2: ["locationName", "address", "startsAt", "endsAt", "capacity"],
  3: [],
};

type ActivityCreationStep = 1 | 2 | 3;

function getActivityStepForField(
  field: keyof ActivityCreationFormValues,
): ActivityCreationStep {
  if (activityStepFields[1].includes(field)) return 1;
  if (activityStepFields[2].includes(field)) return 2;
  return 3;
}

export default function ActivityCreationForm({
  activityId,
}: {
  activityId?: string;
}) {
  const { clearAuthentication, user } = useAuthContext();
  const categoriesQuery = useQuery(ACTIVITY_CATEGORIES);
  const activityQuery = useQuery(ACTIVITY_BY_ID, {
    variables: { id: activityId ?? "" },
    skip: !activityId,
    fetchPolicy: "network-only",
  });
  const [createActivity, { loading: mutationLoading }] =
    useMutation(CREATE_ACTIVITY);
  const [updateActivity, { loading: updateLoading }] =
    useMutation(UPDATE_ACTIVITY);
  const [createUploadSignature] = useMutation(CREATE_IMAGE_UPLOAD_SIGNATURE);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [removeCoverImage, setRemoveCoverImage] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [savedActivityId, setSavedActivityId] = useState<string | null>(null);
  const [formStep, setFormStep] = useState<ActivityCreationStep>(1);
  const submissionLock = useRef(false);
  const activity = activityQuery.data?.activity;
  const activityValues = useMemo<ActivityCreationFormValues | undefined>(
    () =>
      activity
        ? {
            title: activity.title,
            description: activity.description,
            categoryId: activity.category.id,
            locationName: activity.locationName,
            address: activity.address ?? "",
            startsAt: formatDateTimeLocalInput(activity.startsAt),
            endsAt: formatDateTimeLocalInput(activity.endsAt),
            capacity: activity.capacity,
          }
        : undefined,
    [activity],
  );
  const formMethods = useForm<ActivityCreationFormValues>({
    resolver: zodResolver(activityCreationSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      locationName: "",
      address: "",
      startsAt: "",
      endsAt: "",
      capacity: 10,
    },
    values: activityValues,
  });

  const {
    handleSubmit,
    trigger,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isValidating },
  } = formMethods;
  const isBusy =
    mutationLoading || updateLoading || isSubmitting || isValidating || uploadingCover;
  const availableCategories = categoriesQuery.data?.activityCategories ?? [];
  const categories =
    activity &&
    !availableCategories.some((category) => category.id === activity.category.id)
      ? [...availableCategories, activity.category]
      : availableCategories;
  const fieldsetDisabled =
    isBusy || Boolean(savedActivityId) || categoriesQuery.loading;

  function handleCoverFileChange(file: File | null) {
    setSelectedCoverFile(file);
    setRemoveCoverImage(file === null);
  }

  async function goToNextStep() {
    if (formStep === 3 || isBusy) return;

    const isValid = await trigger(activityStepFields[formStep]);
    if (!isValid) return;

    clearErrors("root.server");
    setFormStep(formStep === 1 ? 2 : 3);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formStep !== 3) void goToNextStep();
  }

  function handleSaveClick() {
    if (formStep !== 3 || isBusy || submissionLock.current) return;

    submissionLock.current = true;
    void handleSubmit(saveActivity)().finally(() => {
      submissionLock.current = false;
    });
  }

  async function saveActivity(values: ActivityCreationFormValues) {
    if (isBusy || savedActivityId) return;
    clearErrors();

    try {
      let coverImage = removeCoverImage ? null : (activity?.coverImage ?? null);
      if (selectedCoverFile) {
        setUploadingCover(true);
        const { data: signatureData } = await createUploadSignature({
          variables: { purpose: "ACTIVITY_COVER" },
        });
        if (!signatureData?.createImageUploadSignature) {
          throw new Error("Could not authorize the image upload.");
        }
        const uploaded = await uploadImageToCloudinary(
          selectedCoverFile,
          signatureData.createImageUploadSignature,
        );
        coverImage = uploaded.secureUrl;
      }

      const input = {
        title: values.title.trim(),
        description: values.description.trim(),
        coverImage,
        categoryId: values.categoryId,
        locationName: values.locationName.trim(),
        address: values.address.trim() || null,
        startsAt: new Date(values.startsAt).toISOString(),
        endsAt: values.endsAt ? new Date(values.endsAt).toISOString() : null,
        capacity: values.capacity,
      };

      let savedActivityId: string | undefined;
      if (activityId) {
        const { data } = await updateActivity({
          variables: { id: activityId, input },
        });
        savedActivityId = data?.updateActivity.id;
      } else {
        const { data } = await createActivity({
          variables: { input },
          update(cache, { data: mutationData }) {
            const createdActivity = mutationData?.createActivity;
            if (!createdActivity) return;

            const existing =
              cache.readQuery<
                MyHostedActivitiesData,
                { input: { limit: number; offset: number } }
              >({
                query: MY_HOSTED_ACTIVITIES,
                variables: hostedActivitiesVariables,
              })?.myHostedActivities ?? [];

            cache.writeQuery<
              MyHostedActivitiesData,
              { input: { limit: number; offset: number } }
            >({
              query: MY_HOSTED_ACTIVITIES,
              variables: hostedActivitiesVariables,
              data: {
                myHostedActivities: [
                  createdActivity,
                  ...existing.filter((item) => item.id !== createdActivity.id),
                ].slice(0, hostedActivitiesVariables.input.limit),
              },
            });
          },
        });
        savedActivityId = data?.createActivity.id;
      }

      if (!savedActivityId) {
        throw new Error("The server returned no saved activity.");
      }

      setSavedActivityId(savedActivityId);
    } catch (requestError) {
      if (isUnauthenticatedError(requestError)) {
        clearAuthentication();
        return;
      }

      let hasFieldErrors = false;
      let firstInvalidStep: ActivityCreationStep | null = null;
      if (CombinedGraphQLErrors.is(requestError)) {
        for (const graphQLError of requestError.errors) {
          const validationErrors = graphQLError.extensions?.validationErrors;
          if (!Array.isArray(validationErrors)) continue;

          for (const validationError of validationErrors) {
            if (
              typeof validationError !== "object" ||
              validationError === null ||
              !("field" in validationError) ||
              !("message" in validationError) ||
              typeof validationError.message !== "string"
            ) {
              continue;
            }

            const field = getActivityCreationValidationField(
              validationError.field,
            );
            if (!field) continue;

            setError(field, { message: validationError.message });
            firstInvalidStep ??= getActivityStepForField(field);
            hasFieldErrors = true;
          }
        }
      }

      if (firstInvalidStep) setFormStep(firstInvalidStep);

      if (!hasFieldErrors) {
        setError("root.server", {
          message: getRequestErrorMessage(
            requestError,
            activityId
              ? "We couldn’t save your changes. Please try again."
              : "We couldn’t save your draft. Please try again.",
          ),
        });
      }
    } finally {
      setUploadingCover(false);
    }
  }

  if (activityId && activityQuery.loading) {
    return (
      <section className="mx-auto max-w-3xl" role="status">
        <p className="eyebrow">HOST WORKSPACE</p>
        <p className="mt-4 text-[var(--color-secondary-text)]">
          Loading activity…
        </p>
      </section>
    );
  }

  if (activityId && activityQuery.error) {
    return (
      <section className="mx-auto max-w-3xl" role="alert">
        <p className="eyebrow">HOST WORKSPACE</p>
        <h1 className="type-heading mt-2">We couldn’t load this activity.</h1>
        <Link
          className="ui-button ui-button-secondary mt-4"
          href="/host/activities"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to My Activities
        </Link>
        <button
          className="ui-button ui-button-secondary ml-2 mt-4"
          onClick={() => void activityQuery.refetch()}
          type="button"
        >
          Try again
        </button>
      </section>
    );
  }

  if (
    activityId &&
    (!activity || !user || activity.host.id !== user.id)
  ) {
    return (
      <section className="mx-auto max-w-3xl">
        <p className="eyebrow">HOST WORKSPACE</p>
        <h1 className="type-heading mt-2">Activity not available</h1>
        <p className="mt-2 text-[var(--color-secondary-text)]" role="alert">
          This activity could not be found in your host workspace.
        </p>
        <Link
          className="ui-button ui-button-secondary mt-4"
          href="/host/activities"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to My Activities
        </Link>
      </section>
    );
  }

  if (
    activityId &&
    activity &&
    activity.status !== "DRAFT" &&
    activity.status !== "PUBLISHED"
  ) {
    return (
      <section className="mx-auto max-w-3xl">
        <p className="eyebrow">HOST WORKSPACE</p>
        <h1 className="type-heading mt-2">This activity can’t be edited</h1>
        <p className="mt-2 text-[var(--color-secondary-text)]" role="alert">
          Cancelled and completed activities are read-only.
        </p>
        <Link
          className="ui-button ui-button-secondary mt-4"
          href="/host/activities"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to My Activities
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <p className="eyebrow">HOST WORKSPACE</p>
      <h1 className="type-display mt-1 text-3xl sm:text-4xl">
        {activityId ? "Edit activity" : "Create an activity"}
      </h1>
      <p className="mt-2 text-[var(--color-secondary-text)]">
        {activityId
          ? "Update the details for your activity."
          : "Add the details now. Your activity will be saved as a draft."}
      </p>

      <FormProvider {...formMethods}>
        <div className="mt-6 flex justify-center">
          <form
            className="edit-profile-form ui-card"
            noValidate
            onSubmit={handleFormSubmit}
          >
            <div className="host-step-indicator">
              <span>Step {formStep} of 3</span>
              <div
                aria-label="Activity creation progress"
                aria-valuemax={3}
                aria-valuemin={0}
                aria-valuenow={formStep}
                aria-valuetext={`Step ${formStep} of 3`}
                className="host-step-progress"
                role="progressbar"
              >
                <span
                  className="host-step-progress-value"
                  style={{ width: `${(formStep / 3) * 100}%` }}
                />
              </div>
            </div>

            <ActivityCreationSteps
              categories={categories}
              categoriesError={Boolean(categoriesQuery.error)}
              categoriesLoading={categoriesQuery.loading}
              disabled={fieldsetDisabled}
              initialCoverImage={activity?.coverImage ?? null}
              onRetryCategories={() => void categoriesQuery.refetch()}
              onCoverFileChange={handleCoverFileChange}
              step={formStep}
            />

            {errors.root?.server?.message && (
              <p className="edit-profile-server-error" role="alert">
                {errors.root.server.message}
              </p>
            )}

            {savedActivityId ? (
              <div className="edit-profile-actions" role="status">
                <p className="text-sm font-medium text-green-800">
                  {activityId
                    ? "Changes saved. Your activity has been updated."
                    : "Draft saved. You can find it in My Activities."}
                </p>
                <Link
                  className="ui-button ui-button-primary"
                  href="/host/activities"
                >
                  View My Activities
                </Link>
              </div>
            ) : (
              <div className="edit-profile-actions">
                {formStep === 1 ? (
                  <Link
                    aria-disabled={isBusy}
                    className="ui-button ui-button-secondary"
                    href="/host/activities"
                    tabIndex={isBusy ? -1 : undefined}
                  >
                    <ArrowLeft aria-hidden="true" size={16} />
                    Back to My Activities
                  </Link>
                ) : (
                  <button
                    className="ui-button ui-button-secondary"
                    disabled={isBusy}
                    onClick={() => {
                      clearErrors("root.server");
                      setFormStep(formStep === 3 ? 2 : 1);
                    }}
                    type="button"
                  >
                    <ArrowLeft aria-hidden="true" size={16} />
                    Back
                  </button>
                )}

                {formStep === 3 ? (
                  <button
                    aria-busy={isBusy}
                    className="edit-profile-submit ui-button ui-button-primary ui-button-standard"
                    disabled={isBusy}
                    onClick={handleSaveClick}
                    type="button"
                  >
                    {isBusy && (
                      <span aria-hidden="true" className="auth-spinner" />
                    )}
                    {activityId ? "Save Changes" : "Save as Draft"}
                  </button>
                ) : (
                  <button
                    className="ui-button ui-button-primary ui-button-standard"
                    disabled={
                      isBusy ||
                      (formStep === 1 &&
                        (categoriesQuery.loading ||
                          Boolean(categoriesQuery.error) ||
                          categories.length === 0))
                    }
                    onClick={() => void goToNextStep()}
                    type="button"
                  >
                    Continue
                    <ArrowRight aria-hidden="true" size={17} />
                  </button>
                )}
              </div>
            )}
          </form>
        </div>
      </FormProvider>
    </section>
  );
}
