
import { useState } from "react";
import {
  login,
  register,
  type AuthUser,
} from "../services/auth-service";

interface AuthPageProps {
  onLogin: (user: AuthUser) => void;
}

export default function AuthPage({ onLogin }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const user = await login(email.trim(), password);
        onLogin(user);
      } else {
        await register(fullName.trim(), email.trim(), password);
        const user = await login(email.trim(), password);
        onLogin(user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin((current) => !current);
    setError("");
    setPassword("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10 dark:bg-stone-950">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-stone-50 p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:p-10">
        <div className="mb-9 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            TaskFlow<span className="text-stone-400">.</span>
          </h1>

          <p className="mt-3 text-base text-stone-500 dark:text-stone-400">
            {isLogin
              ? "Sign in to manage your tasks."
              : "Create your TaskFlow account."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label
                htmlFor="full-name"
                className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Full name
              </label>

              <input
                id="full-name"
                required
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-500 dark:focus:ring-stone-800"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300"
            >
              Email address
            </label>

            <input
              id="email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-500 dark:focus:ring-stone-800"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300"
            >
              Password
            </label>

            <input
              id="password"
              required
              minLength={isLogin ? undefined : 8}
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-500 dark:focus:ring-stone-800"
              placeholder="Enter your password"
            />

            {!isLogin && (
              <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                Password must contain at least 8 characters.
              </p>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-stone-900 px-4 py-3.5 text-base font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-stone-500 dark:text-stone-400">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={switchMode}
            className="font-semibold text-stone-900 underline-offset-4 hover:underline dark:text-stone-100"
          >
            {isLogin ? "Create account" : "Sign in"}
          </button>
        </p>
      </div>
    </main>
  );
}
