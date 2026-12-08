import AuthScreen from "@/components/auth-screen";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const { returnTo } = await searchParams;
  const redirectTo =
    typeof returnTo === "string" &&
    (/^\/activities\/[^/\\?#]+$/.test(returnTo) ||
      returnTo === "/become-a-host" ||
      returnTo === "/my-activities" ||
      returnTo === "/profile")
      ? returnTo
      : "/explore";

  if (!process.env.NEXT_PUBLIC_GRAPHQL_URL) {
    return (
      <main className="api-config-error" role="alert">
        <h1 className="type-display">Authentication needs a little setup</h1>
        <p>
          Set <code>NEXT_PUBLIC_GRAPHQL_URL</code> to your GraphQL endpoint and
          restart the client.
        </p>
      </main>
    );
  }

  return <AuthScreen redirectTo={redirectTo} />;
}
