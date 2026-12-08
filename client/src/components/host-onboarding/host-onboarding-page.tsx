"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useMutation, useQuery } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import ExploreHeader from "@/components/explore/explore-header";
import HostPromotionPanel from "@/components/host-onboarding/host-promotion-panel";
import {
  ACTIVITY_CATEGORIES,
  type ActivityCategoriesData,
} from "@/lib/graphql/operations/activities";
import {
  MY_HOST_APPLICATION_HISTORY,
  MY_LATEST_HOST_APPLICATION,
  SUBMIT_HOST_APPLICATION,
  type HostApplication,
  type MyHostApplicationHistoryData,
  type MyLatestHostApplicationData,
} from "@/lib/graphql/operations/host-applications";
import {
  hostApplicationSchema,
  type HostApplicationFormValues,
  type HostApplicationSubmissionValues,
} from "@/lib/host-application-validation";
import { useAuthContext } from "@/providers/auth-provider";

const emptyForm: HostApplicationFormValues = {
  categoryIds: [],
  motivation: "",
  hasOrganizedBefore: "",
};

function isUnauthenticated(error: unknown) {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(
      (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
    )
  );
}

function getRequestErrorMessage(error: unknown) {
  if (CombinedGraphQLErrors.is(error)) {
    return (
      error.errors[0]?.message ??
      "We couldn't submit your application. Please try again."
    );
  }

  if (error instanceof Error && error.message === "Failed to fetch") {
    return "We couldn't reach Huddle. Check your connection and try again.";
  }

  return error instanceof Error
    ? error.message
    : "We couldn't submit your application. Please try again.";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function getStatusLabel(status: HostApplication["status"]) {
  switch (status) {
    case "PENDING":
      return "In review";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Not approved";
  }
}

function getValidationField(field: unknown) {
  if (field === "motivation") return "motivation" as const;
  if (field === "categoryIds") return "categoryIds" as const;
  if (field === "hasOrganizedBefore") return "hasOrganizedBefore" as const;
  return null;
}

function LoadingState() {
  return (
    <div aria-busy="true" className="my-activities-state" role="status">
      <span aria-hidden="true" className="auth-spinner" />
      <span className="sr-only">Loading host application</span>
    </div>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="my-activities-state my-activities-error" role="alert">
      <h2>We couldn’t load your host application.</h2>
      <p>Please check your connection and try again.</p>
      <button
        className="ui-button ui-button-secondary"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}

function ApplicationStatus({
  application,
  isHost,
  onReapply,
  onViewHistory,
}: {
  application: HostApplication | null;
  isHost: boolean;
  onReapply: () => void;
  onViewHistory: () => void;
}) {
  const status = isHost ? "APPROVED" : application?.status;
  if (!status) return null;

  const isPending = status === "PENDING";
  const isApproved = status === "APPROVED";

  return (
    <section
      aria-labelledby="host-application-status-heading"
      className={`host-status-card ui-card host-status-${status.toLowerCase()}`}
      id="application-status"
    >
      <div aria-hidden="true" className="host-status-icon">
        {isPending ? (
          <Clock3 size={24} />
        ) : isApproved ? (
          <Check size={24} />
        ) : (
          <CalendarDays size={24} />
        )}
      </div>
      <div className="host-status-copy">
        <p className="eyebrow">
          {isPending
            ? "APPLICATION RECEIVED"
            : isApproved
              ? "WELCOME, HOST"
              : "APPLICATION UPDATE"}
        </p>
        <h2 className="type-heading" id="host-application-status-heading">
          {isPending
            ? "Your application is in!"
            : isApproved
              ? "You’re officially a Huddle host!"
              : "Your application wasn’t approved this time"}
        </h2>
        <p>
          {isPending
            ? "Thanks for sharing what you’d love to host. We’ll take it from here."
            : isApproved
              ? "Congratulations! Your host privileges are active, and you’re ready to start bringing people together."
              : "Thanks for applying. You’re welcome to try again with an updated application."}
        </p>
        <span
          className={`host-status-badge host-status-badge-${status.toLowerCase()}`}
        >
          {isHost ? "Host access active" : getStatusLabel(status)}
        </span>
        {application && (
          <p className="host-status-date">
            <CalendarDays aria-hidden="true" size={15} />
            <span>
              {isPending ? "Submitted" : "Application date"}{" "}
              <time dateTime={application.createdAt}>
                {formatDate(application.createdAt)}
              </time>
            </span>
          </p>
        )}
        {application?.categories.length ? (
          <ul aria-label="Selected activity categories" className="host-status-categories">
            {application.categories.map(({ categoryId, category }) => (
              <li key={categoryId}>{category.name}</li>
            ))}
          </ul>
        ) : null}
        {status === "REJECTED" && application?.rejectionReason && (
          <div className="host-rejection-reason">
            <h3>Review feedback</h3>
            <p>{application.rejectionReason}</p>
          </div>
        )}
        {isPending && (
          <button
            className="host-inline-action"
            onClick={onViewHistory}
            type="button"
          >
            View application history
          </button>
        )}
        {isApproved && (
          <Link
            className="ui-button ui-button-primary ui-button-standard"
            href="/explore"
          >
            Explore Huddle
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        )}
        {status === "REJECTED" && (
          <button
            className="ui-button ui-button-primary ui-button-standard"
            onClick={onReapply}
            type="button"
          >
            Apply again
            <ArrowRight aria-hidden="true" size={17} />
          </button>
        )}
      </div>
      </section>
  );
}

function ApplicationHistory({
  applications,
  error,
  onRetry,
  showEmpty,
}: {
  applications: HostApplication[];
  error: boolean;
  onRetry: () => void;
  showEmpty: boolean;
}) {
  return (
    <section
      aria-labelledby="host-history-heading"
      className="host-history"
      id="application-history"
    >
      <div className="host-section-heading">
        <div>
          <p className="eyebrow">YOUR JOURNEY</p>
          <h2 className="type-heading" id="host-history-heading">
            Application history
          </h2>
        </div>
      </div>
      {error ? (
        <div className="host-history-error" role="alert">
          <p>We couldn’t load your application history.</p>
          <button className="host-text-button" onClick={onRetry} type="button">
            Try again
          </button>
        </div>
      ) : applications.length === 0 ? (
        <p className="host-history-empty">
          {showEmpty
            ? "No applications yet. Your history will appear here."
            : "Your applications will appear here."}
        </p>
      ) : (
        <ol className="host-history-list">
          {applications.map((application) => (
            <li className="host-history-item ui-card" key={application.id}>
              <div className="host-history-topline">
                <span
                  className={`host-status-badge host-status-badge-${application.status.toLowerCase()}`}
                >
                  {getStatusLabel(application.status)}
                </span>
                <time dateTime={application.createdAt}>
                  {formatDate(application.createdAt)}
                </time>
              </div>
              <p className="host-history-categories">
                {application.categories.length > 0
                  ? application.categories
                      .map(({ category }) => category.name)
                      .join(", ")
                  : "No categories listed"}
              </p>
              {application.status === "REJECTED" &&
                application.rejectionReason && (
                  <p className="host-history-reason">
                    Feedback: {application.rejectionReason}
                  </p>
                )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function HostApplicationPage() {
  const router = useRouter();
  const {
    user,
    status: authStatus,
    clearAuthentication,
  } = useAuthContext();
  const [submittedApplication, setSubmittedApplication] =
    useState<HostApplication | null>(null);
  const [showReapplicationForm, setShowReapplicationForm] = useState(false);
  const [isHistoryView, setIsHistoryView] = useState(false);
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const latestQuery = useQuery(MY_LATEST_HOST_APPLICATION, {
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });
  const historyQuery = useQuery(MY_HOST_APPLICATION_HISTORY, {
    skip: authStatus !== "authenticated",
    fetchPolicy: "network-only",
  });
  const categoriesQuery = useQuery<ActivityCategoriesData>(
    ACTIVITY_CATEGORIES,
    {
      skip: authStatus !== "authenticated",
      fetchPolicy: "network-only",
    },
  );
  const [submitApplication, { loading: mutationLoading }] = useMutation(
    SUBMIT_HOST_APPLICATION,
    {
      update(cache, { data }) {
        const application = data?.submitHostApplication;
        if (!application) return;

        cache.writeQuery<MyLatestHostApplicationData>({
          query: MY_LATEST_HOST_APPLICATION,
          data: { myLatestHostApplication: application },
        });

        const previousHistory =
          cache.readQuery<MyHostApplicationHistoryData>({
            query: MY_HOST_APPLICATION_HISTORY,
          })?.myHostApplicationHistory ?? [];
        cache.writeQuery<MyHostApplicationHistoryData>({
          query: MY_HOST_APPLICATION_HISTORY,
          data: {
            myHostApplicationHistory: [
              application,
              ...previousHistory.filter(
                (existing) => existing.id !== application.id,
              ),
            ],
          },
        });
      },
    },
  );
  const {
    register,
    handleSubmit,
    trigger,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<
    HostApplicationFormValues,
    unknown,
    HostApplicationSubmissionValues
  >({
    resolver: zodResolver(hostApplicationSchema),
    defaultValues: emptyForm,
  });
  const isBusy = mutationLoading || isSubmitting;
  const latestApplication =
    submittedApplication ?? latestQuery.data?.myLatestHostApplication ?? null;
  const history = historyQuery.data?.myHostApplicationHistory ?? [];
  const applications = submittedApplication
    ? [
        submittedApplication,
        ...history.filter(
          (application) => application.id !== submittedApplication.id,
        ),
      ]
    : history;
  const isHost =
    user?.role === "HOST" || latestApplication?.status === "APPROVED";
  const canApply =
    user?.role === "USER" &&
    !isHost &&
    latestApplication?.status !== "PENDING";
  const showApplicationForm =
    canApply &&
    (latestApplication?.status !== "REJECTED" || showReapplicationForm);
  const showStatusView =
    user?.role !== "ADMIN" &&
    (Boolean(isHost) || Boolean(latestApplication)) &&
    !showApplicationForm;
  const showHistoryButton =
    user?.role !== "ADMIN" && authStatus === "authenticated";
  useEffect(() => {
    if (authStatus === "unauthenticated") {
      const query = new URLSearchParams({ returnTo: "/become-a-host" });
      router.replace(`/login?${query.toString()}`);
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (
      isUnauthenticated(latestQuery.error) ||
      isUnauthenticated(historyQuery.error) ||
      isUnauthenticated(categoriesQuery.error)
    ) {
      clearAuthentication();
    }
  }, [
    categoriesQuery.error,
    clearAuthentication,
    historyQuery.error,
    latestQuery.error,
  ]);

  async function onSubmit(values: HostApplicationSubmissionValues) {
    if (isBusy || user?.role !== "USER") return;
    clearErrors("root.server");

    try {
      const { data } = await submitApplication({
        variables: {
          input: {
            motivation: values.motivation.trim(),
            hasOrganizedBefore: values.hasOrganizedBefore === "yes",
            categoryIds: values.categoryIds,
          },
        },
      });

      if (!data?.submitHostApplication) {
        throw new Error("The server returned no host application.");
      }

      setSubmittedApplication(data.submitHostApplication);
      setShowReapplicationForm(false);
      reset(emptyForm);
    } catch (requestError) {
      if (isUnauthenticated(requestError)) {
        clearAuthentication();
        return;
      }

      let hasFieldErrors = false;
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

            const field = getValidationField(validationError.field);
            if (!field) continue;

            setError(field, { message: validationError.message });
            hasFieldErrors = true;
          }
        }
      }

      if (!hasFieldErrors) {
        setError("root.server", {
          message: getRequestErrorMessage(requestError),
        });
      }
    }
  }

  async function goToApplicationStepTwo() {
    const isValid = await trigger("categoryIds");
    if (isValid) setFormStep(2);
  }

  function showReapplication() {
    reset(emptyForm);
    setFormStep(1);
    setShowReapplicationForm(true);
    setIsHistoryView(false);
  }

  return (
    <div className="explore-backdrop explore-page-backdrop">
      <main className="explore-shell explore-page-shell">
        <ExploreHeader />
        <div className="host-onboarding-content">
          <div className="host-onboarding-layout">
            <HostPromotionPanel />
            <section
              aria-labelledby="host-application-page-heading"
              className="host-application-panel"
            >
              <header className="host-panel-header">
                <h1
                  className="type-heading"
                  id="host-application-page-heading"
                >
                  Become a Host
                </h1>
                {showHistoryButton && (
                  <button
                    aria-label={
                      isHistoryView
                        ? "Back to your application"
                        : "View application history"
                    }
                    className="host-history-toggle"
                    onClick={() => setIsHistoryView((current) => !current)}
                    type="button"
                  >
                    {isHistoryView ? (
                      <>
                        <ArrowLeft aria-hidden="true" size={16} />
                        Back
                      </>
                    ) : (
                      "History"
                    )}
                  </button>
                )}
              </header>

              <div className="host-panel-content">
                {authStatus === "loading" ||
                authStatus === "unauthenticated" ||
                latestQuery.loading ||
                historyQuery.loading ? (
                  <LoadingState />
                ) : latestQuery.error ? (
                  <LoadError onRetry={() => void latestQuery.refetch()} />
                ) : user?.role === "ADMIN" ? (
                  <div className="host-panel-message" role="status">
                    Host applications are for Huddle members.
                  </div>
                ) : isHistoryView ? (
                  <ApplicationHistory
                    applications={applications}
                    error={Boolean(historyQuery.error)}
                    onRetry={() => void historyQuery.refetch()}
                    showEmpty
                  />
                ) : showStatusView ? (
                  <ApplicationStatus
                    application={latestApplication}
                    isHost={Boolean(isHost)}
                    onReapply={showReapplication}
                    onViewHistory={() => setIsHistoryView(true)}
                  />
                ) : user?.role === "USER" && showApplicationForm ? (
                <section
                    aria-labelledby="host-step-heading"
                    className="host-application-section"
                    id="host-application"
                  >
                  <div className="host-step-indicator">
                    <span>Step {formStep} of 2</span>
                    <div
                      aria-label="Application progress"
                      aria-valuemax={2}
                      aria-valuemin={0}
                      aria-valuenow={formStep}
                      aria-valuetext={`Step ${formStep} of 2`}
                      className="host-step-progress"
                      role="progressbar"
                    >
                      <span
                        className="host-step-progress-value"
                        style={{ width: `${formStep * 50}%` }}
                      />
                    </div>
                  </div>

                  {categoriesQuery.loading ? (
                    <LoadingState />
                  ) : categoriesQuery.error ? (
                    <LoadError onRetry={() => void categoriesQuery.refetch()} />
                  ) : (
                    <form
                      className="host-application-form"
                      noValidate
                      onSubmit={
                        formStep === 1
                          ? (event) => {
                              event.preventDefault();
                              void goToApplicationStepTwo();
                            }
                          : handleSubmit(onSubmit)
                      }
                    >
                      {formStep === 1 ? (
                        <div className="host-form-step" key="activity-step">
                          <div className="host-step-heading">
                            <h2
                              className="type-heading"
                              id="host-step-heading"
                            >
                              What would you like to host?
                            </h2>
                            <p>
                              Pick the activities you&apos;re excited to share.
                            </p>
                          </div>
                          <fieldset
                            aria-describedby={
                              errors.categoryIds
                                ? "host-category-error"
                                : undefined
                            }
                            className="host-form-fieldset"
                          >
                            <legend className="sr-only">
                              Select one or more activity categories
                            </legend>
                            {categoriesQuery.data?.activityCategories.length ? (
                              <div className="host-category-grid">
                                {categoriesQuery.data.activityCategories.map(
                                  (category) => (
                                    <label
                                      className="host-category-option"
                                      htmlFor={`host-category-${category.id}`}
                                      key={category.id}
                                    >
                                      <input
                                        {...register("categoryIds")}
                                        id={`host-category-${category.id}`}
                                        value={category.id}
                                        type="checkbox"
                                      />
                                      <span>{category.name}</span>
                                    </label>
                                  ),
                                )}
                              </div>
                            ) : (
                              <p className="host-form-note">
                                Activity categories aren’t available right now.
                                Please try again later.
                              </p>
                            )}
                            {errors.categoryIds?.message && (
                              <p
                                className="host-field-error"
                                id="host-category-error"
                                role="alert"
                              >
                                {errors.categoryIds.message}
                              </p>
                            )}
                          </fieldset>
                          <div className="host-step-actions">
                            <button
                              className="ui-button ui-button-primary ui-button-standard"
                              disabled={
                                !categoriesQuery.data?.activityCategories
                                  .length
                              }
                              type="button"
                              onClick={() => void goToApplicationStepTwo()}
                            >
                              Next
                              <ArrowRight aria-hidden="true" size={17} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="host-form-step" key="about-step">
                          <div className="host-step-heading">
                            <h2
                              className="type-heading"
                              id="host-step-heading"
                            >
                              Tell us a little about yourself.
                            </h2>
                            <p>
                              A few details about what you&apos;d love to
                              create.
                            </p>
                          </div>
                          <div className="host-step-fields">
                            <div className="host-form-field">
                              <label htmlFor="host-motivation">
                                Why do you want to become a host?
                              </label>
                              <textarea
                                {...register("motivation")}
                                aria-describedby={
                                  errors.motivation
                                    ? "host-motivation-error"
                                    : "host-motivation-hint"
                                }
                                aria-invalid={Boolean(errors.motivation)}
                                className="ui-textarea"
                                id="host-motivation"
                                maxLength={2200}
                                placeholder="What would you love to bring people together for?"
                                rows={4}
                              />
                              {errors.motivation?.message ? (
                                <p
                                  className="host-field-error"
                                  id="host-motivation-error"
                                  role="alert"
                                >
                                  {errors.motivation.message}
                                </p>
                              ) : (
                                <p
                                  className="host-form-note"
                                  id="host-motivation-hint"
                                >
                                  A few sentences is plenty.
                                </p>
                              )}
                            </div>

                            <fieldset className="host-form-fieldset">
                              <legend>
                                Have you organized activities before?
                              </legend>
                              <div className="host-choice-group">
                                <label className="host-choice-option">
                                  <input
                                    {...register("hasOrganizedBefore")}
                                    type="radio"
                                    value="yes"
                                  />
                                  <span>Yes</span>
                                </label>
                                <label className="host-choice-option">
                                  <input
                                    {...register("hasOrganizedBefore")}
                                    type="radio"
                                    value="no"
                                  />
                                  <span>No</span>
                                </label>
                              </div>
                              {errors.hasOrganizedBefore?.message && (
                                <p className="host-field-error" role="alert">
                                  {errors.hasOrganizedBefore.message}
                                </p>
                              )}
                            </fieldset>
                          </div>

                          {errors.root?.server?.message && (
                            <p className="host-server-error" role="alert">
                              {errors.root.server.message}
                            </p>
                          )}

                          <div className="host-step-actions host-step-actions-split">
                            <button
                              className="ui-button ui-button-secondary"
                              disabled={isBusy}
                              onClick={() => setFormStep(1)}
                              type="button"
                            >
                              <ArrowLeft aria-hidden="true" size={16} />
                              Back
                            </button>
                            <button
                              className="ui-button ui-button-primary ui-button-standard"
                              disabled={isBusy}
                              aria-busy={isBusy}
                              type="submit"
                            >
                              {isBusy && (
                                <span
                                  aria-hidden="true"
                                  className="auth-spinner"
                                />
                              )}
                              Submit Application
                              {!isBusy && (
                                <ArrowRight aria-hidden="true" size={17} />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}
                </section>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
