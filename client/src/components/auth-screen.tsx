"use client";

import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useLazyQuery, useMutation } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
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
      return "We couldn't reach Huddle. Check your connection and try again.";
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
        <EyeOff aria-hidden="true" size={24} strokeWidth={1.7} />
      ) : (
        <Eye aria-hidden="true" size={24} strokeWidth={1.7} />
      )}
    </button>
  );
}

export default function AuthScreen({ redirectTo }: { redirectTo: string }) {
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
      router.replace(redirectTo);
    }
  }, [isRestoring, redirectTo, router, user]);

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
        <header className="auth-brand" aria-label="Huddle">
          <BrandMark />
          <span>huddle</span>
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
                <Check size={25} strokeWidth={2} />
              </div>
              <p className="eyebrow">YOU’RE IN</p>
              <h1 className="type-display" id="auth-heading">
                Welcome, {user.name.split(" ")[0]}.
              </h1>
              <p className="auth-description">
                You’re signed in as <span className="user-email">{user.email}</span>.
                Good things are better together.
              </p>
            </div>
          ) : (
            <div className="auth-panel" key={step}>
              <div className="card-intro">
                <p className="eyebrow">
                  {step === "email" ? "A BETTER WAY TO MAKE PLANS" : "WELCOME TO HUDDLE"}
                </p>
                <h1 className="type-display" id="auth-heading">
                  {heading}
                </h1>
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
                      className="auth-input ui-input"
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
                    className="primary-button ui-button ui-button-primary ui-button-standard"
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
                        <ArrowRight aria-hidden="true" size={20} strokeWidth={1.7} />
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
                        className="auth-input ui-input"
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
                    className="primary-button ui-button ui-button-primary ui-button-standard"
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
                    New to Huddle?{" "}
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
                      className="auth-input ui-input"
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
                        className="auth-input ui-input"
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
                    className="primary-button ui-button ui-button-primary ui-button-standard"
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
