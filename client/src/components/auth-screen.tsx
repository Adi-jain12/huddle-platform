"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useLazyQuery, useMutation } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  emailSchema,
  loginFormSchema,
  signupFormSchema,
  type EmailFormValues,
  type LoginFormValues,
  type SignupFormValues,
} from "@/lib/auth-validation";
import { CHECK_EMAIL, LOGIN, REGISTER } from "@/lib/graphql/operations/auth";
import { useAuthContext } from "@/providers/auth-provider";

type AuthStep = "email" | "login" | "signup";

function getErrorMessage(error: unknown) {
  if (CombinedGraphQLErrors.is(error)) {
    const graphQLError = error.errors[0];
    const fieldErrors = graphQLError?.extensions?.errors;
    if (fieldErrors && typeof fieldErrors === "object") {
      const firstFieldError = Object.values(fieldErrors)
        .flat()
        .find((message): message is string => typeof message === "string");
      if (firstFieldError) {
        return firstFieldError;
      }
    }

    return graphQLError?.message ?? "We couldn't complete that request.";
  }

  if (error instanceof Error) {
    if (error.message === "Failed to fetch") {
      return "We couldn't reach Quest. Check your connection and try again.";
    }
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function Spinner() {
  return <span aria-hidden="true" className="auth-spinner" />;
}

function BrandMark() {
  return (
    <div aria-hidden="true" className="brand-mark">
      <svg viewBox="0 0 32 32" fill="none">
        <path
          d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M12.1 12.35a5.55 5.55 0 1 1 7.8 7.9l-7.8-7.9Zm0 0 7.8 7.9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-label={visible ? "Hide password" : "Show password"}
      className="password-toggle"
      onClick={onToggle}
      type="button"
    >
      {visible ? (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.7 10.7 0 0 1 12 5c5.1 0 8.5 4.7 9.5 6.4a1.1 1.1 0 0 1 0 1.2 16.3 16.3 0 0 1-3.1 3.6M6.2 6.3a16.2 16.2 0 0 0-3.7 5.1 1.1 1.1 0 0 0 0 1.2C3.5 14.3 6.9 19 12 19c.9 0 1.7-.1 2.5-.4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      )}
    </button>
  );
}

export default function AuthScreen() {
  const router = useRouter();
  const { user, isRestoring, restoreError, setAuthenticatedUser } =
    useAuthContext();
  const [
    executeCheckEmail,
    {
      loading: isCheckingEmail,
      error: checkEmailError,
      variables: checkedEmailVariables,
    },
  ] = useLazyQuery(CHECK_EMAIL, { fetchPolicy: "no-cache" });
  const [
    executeLogin,
    { loading: isLoggingIn, error: loginError, reset: resetLogin },
  ] = useMutation(LOGIN, { fetchPolicy: "no-cache" });
  const [
    executeRegister,
    { loading: isRegistering, error: registerError, reset: resetRegister },
  ] = useMutation(REGISTER, { fetchPolicy: "no-cache" });
  const [step, setStep] = useState<AuthStep>("email");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
    mode: "onChange",
  });
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { password: "" },
    mode: "onChange",
  });
  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: { name: "", password: "" },
    mode: "onChange",
  });
  const trimmedEmail = (
    useWatch({
      control: emailForm.control,
      name: "email",
    }) ?? ""
  ).trim();

  useEffect(() => {
    if (user && !isRestoring) {
      router.replace("/explore");
    }
  }, [isRestoring, router, user]);

  function changeStep(nextStep: AuthStep) {
    resetLogin();
    resetRegister();
    emailForm.clearErrors("root");
    loginForm.clearErrors("root");
    signupForm.clearErrors("root");
    loginForm.reset();
    signupForm.reset();
    setStep(nextStep);
  }

  async function submitEmail(values: EmailFormValues) {
    const trimmedEmail = values.email.trim();
    emailForm.clearErrors("root");
    try {
      const { data } = await executeCheckEmail({
        variables: { email: trimmedEmail },
      });
      if (!data) {
        throw new Error("The server returned no email check response.");
      }
      setStep(data.checkEmail.exists ? "login" : "signup");
    } catch (requestError) {
      emailForm.setError("root", {
        message: getErrorMessage(requestError),
      });
    }
  }

  async function submitLogin(values: LoginFormValues) {
    loginForm.clearErrors("root");
    try {
      const { data } = await executeLogin({
        variables: {
          input: { email: trimmedEmail, password: values.password },
        },
      });
      if (!data) {
        throw new Error("The server returned no login response.");
      }
      setAuthenticatedUser(data.login.user, data.login.accessToken);
    } catch (requestError) {
      loginForm.setError("root", {
        message: getErrorMessage(requestError),
      });
    }
  }

  async function submitSignup(values: SignupFormValues) {
    signupForm.clearErrors("root");
    try {
      const { data } = await executeRegister({
        variables: {
          input: {
            name: values.name.trim(),
            email: trimmedEmail,
            password: values.password,
          },
        },
      });
      if (!data) {
        throw new Error("The server returned no registration response.");
      }
      loginForm.reset();
      loginForm.setError("root", {
        type: "success",
        message: "Your account is ready. Sign in to get started.",
      });
      setStep("login");
    } catch (requestError) {
      signupForm.setError("root", {
        message: getErrorMessage(requestError),
      });
    }
  }

  const heading =
    step === "email"
      ? "Find your people."
      : step === "login"
        ? "Welcome back."
        : "A little about you.";
  const description =
    step === "email"
      ? "Make room for good plans and the people who make them better."
      : step === "login"
        ? "Sign in and pick up where your next good plan begins."
        : "A few details and you’re ready to find your next great plan.";
  const formError =
    emailForm.formState.errors.root?.message ??
    loginForm.formState.errors.root?.message ??
    signupForm.formState.errors.root?.message;
  const requestError =
    step === "email"
      ? checkedEmailVariables?.email === trimmedEmail
        ? checkEmailError
        : undefined
      : step === "login"
        ? loginError
        : registerError;
  const requestErrorMessage =
    formError ?? (requestError ? getErrorMessage(requestError) : undefined);
  const isSuccessMessage = loginForm.formState.errors.root?.type === "success";

  return (
    <main className="auth-backdrop min-h-screen flex items-center justify-center px-5 py-10">
      <div className="auth-image-shade" aria-hidden="true" />
      <div className="auth-content">
        <header className="auth-brand" aria-label="Quest">
          <BrandMark />
          <span>quest</span>
        </header>

        <section aria-labelledby="auth-heading" className="auth-card">
          {isRestoring ? (
            <div className="session-loading" role="status">
              <Spinner />
              <span>Getting things ready…</span>
            </div>
          ) : user ? (
            <div className="success-panel" key="signed-in">
              <div aria-hidden="true" className="success-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="m5 12.5 4.2 4.2L19 7"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <p className="eyebrow">YOU’RE IN</p>
              <h1 id="auth-heading">Welcome, {user.name.split(" ")[0]}.</h1>
              <p className="auth-description">
                You’re signed in as <span className="user-email">{user.email}</span>.
                Good things are better together.
              </p>
            </div>
          ) : (
            <div className="auth-panel" key={step}>
              <div className="card-intro">
                <p className="eyebrow">
                  {step === "email" ? "A BETTER WAY TO MAKE PLANS" : "WELCOME TO QUEST"}
                </p>
                <h1 id="auth-heading">{heading}</h1>
                <p className="auth-description">{description}</p>
              </div>

              {restoreError && (
                <div className="form-message form-message-error" role="status">
                  {restoreError}
                </div>
              )}
              {requestErrorMessage && (
                <div
                  className={
                    isSuccessMessage
                      ? "form-message form-message-success"
                      : "form-message form-message-error"
                  }
                  role={isSuccessMessage ? "status" : "alert"}
                >
                  {requestErrorMessage}
                </div>
              )}

              {step === "email" && (
                <form
                  className="auth-form"
                  onSubmit={emailForm.handleSubmit(submitEmail)}
                  noValidate
                >
                  <div className="field-group">
                    <label className="field-label" htmlFor="email">
                      Email address
                    </label>
                    <input
                      {...emailForm.register("email")}
                      autoComplete="email"
                      autoFocus
                      className="auth-input"
                      id="email"
                      inputMode="email"
                      placeholder="you@example.com"
                      type="email"
                      aria-invalid={Boolean(emailForm.formState.errors.email)}
                      aria-describedby={
                        emailForm.formState.errors.email ? "email-error" : undefined
                      }
                    />
                    {emailForm.formState.errors.email && (
                      <p className="field-error" id="email-error">
                        {emailForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <button
                    className="primary-button"
                    disabled={
                      !emailForm.formState.isValid ||
                      emailForm.formState.isSubmitting ||
                      isCheckingEmail
                    }
                    type="submit"
                  >
                    {emailForm.formState.isSubmitting || isCheckingEmail ? (
                      <>
                        <Spinner />
                        Checking…
                      </>
                    ) : (
                      <>
                        Continue
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path
                            d="M4 10h12m-5-5 5 5-5 5"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.7"
                          />
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              )}

              {step === "login" && (
                <form
                  className="auth-form"
                  onSubmit={loginForm.handleSubmit(submitLogin)}
                  noValidate
                >
                  <div className="selected-email">
                    <span className="selected-email-icon" aria-hidden="true">
                      {trimmedEmail.charAt(0).toUpperCase()}
                    </span>
                    <span className="selected-email-address">{trimmedEmail}</span>
                    <button
                      className="text-button"
                      onClick={() => changeStep("email")}
                      type="button"
                    >
                      Change
                    </button>
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="login-password">
                      Password
                    </label>
                    <div className="password-field">
                      <input
                        {...loginForm.register("password")}
                        autoComplete="current-password"
                        autoFocus
                        className="auth-input"
                        id="login-password"
                        placeholder="Enter your password"
                        type={passwordVisible ? "text" : "password"}
                        aria-invalid={Boolean(loginForm.formState.errors.password)}
                      />
                      <PasswordToggle
                        visible={passwordVisible}
                        onToggle={() => setPasswordVisible((visible) => !visible)}
                      />
                    </div>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="field-error">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                  <button
                    className="primary-button"
                    disabled={
                      !loginForm.formState.isValid ||
                      loginForm.formState.isSubmitting ||
                      isLoggingIn
                    }
                    type="submit"
                  >
                    {loginForm.formState.isSubmitting || isLoggingIn ? (
                      <>
                        <Spinner />
                        Signing in…
                      </>
                    ) : (
                      "Log in"
                    )}
                  </button>
                  <p className="auth-footnote">
                    New to Quest?{" "}
                    <button
                      className="inline-link"
                      onClick={() => changeStep("email")}
                      type="button"
                    >
                      Use another email
                    </button>
                  </p>
                </form>
              )}

              {step === "signup" && (
                <form
                  className="auth-form"
                  onSubmit={signupForm.handleSubmit(submitSignup)}
                  noValidate
                >
                  <div className="selected-email">
                    <span className="selected-email-icon" aria-hidden="true">
                      {trimmedEmail.charAt(0).toUpperCase()}
                    </span>
                    <span className="selected-email-address">{trimmedEmail}</span>
                    <button
                      className="text-button"
                      onClick={() => changeStep("email")}
                      type="button"
                    >
                      Change
                    </button>
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="name">
                      Your name
                    </label>
                    <input
                      {...signupForm.register("name")}
                      autoComplete="name"
                      autoFocus
                      className="auth-input"
                      id="name"
                      maxLength={80}
                      placeholder="What should we call you?"
                      type="text"
                      aria-invalid={Boolean(signupForm.formState.errors.name)}
                    />
                    {signupForm.formState.errors.name && (
                      <p className="field-error">
                        {signupForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="signup-password">
                      Create a password
                    </label>
                    <div className="password-field">
                      <input
                        {...signupForm.register("password")}
                        autoComplete="new-password"
                        className="auth-input"
                        id="signup-password"
                        placeholder="At least 8 characters"
                        type={passwordVisible ? "text" : "password"}
                        aria-invalid={Boolean(signupForm.formState.errors.password)}
                      />
                      <PasswordToggle
                        visible={passwordVisible}
                        onToggle={() => setPasswordVisible((visible) => !visible)}
                      />
                    </div>
                    {signupForm.formState.errors.password && (
                      <p className="field-error">
                        {signupForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>
                  <button
                    className="primary-button"
                    disabled={
                      !signupForm.formState.isValid ||
                      signupForm.formState.isSubmitting ||
                      isRegistering
                    }
                    type="submit"
                  >
                    {signupForm.formState.isSubmitting || isRegistering ? (
                      <>
                        <Spinner />
                        Creating account…
                      </>
                    ) : (
                      "Create account"
                    )}
                  </button>
                  <p className="auth-footnote">
                    Already have an account?{" "}
                    <button
                      className="inline-link"
                      onClick={() => changeStep("email")}
                      type="button"
                    >
                      Check another email
                    </button>
                  </p>
                </form>
              )}
            </div>
          )}
          <div className="card-footer">
            <span>Made for getting out there.</span>
            <span aria-hidden="true" className="footer-sparkle">✳</span>
          </div>
        </section>

        <p className="backdrop-caption">
          <span aria-hidden="true" className="caption-dot" />
          Good things happen together
        </p>
      </div>
    </main>
  );
}
