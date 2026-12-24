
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
        const user = await login(email, password);
        onLogin(user);
      } else {
        await register(fullName, email, password);
        const user = await login(email, password);
        onLogin(user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            TaskFlow<span className="text-gray-400">.</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {isLogin
              ? "Sign in to manage your tasks."
              : "Create your TaskFlow account."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Full name
              </label>

              <input
                required
                value={fullName}
                onChange={(event) =>
                  setFullName(event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-gray-900 dark:border-gray-700"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>

            <input
              required
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-gray-900 dark:border-gray-700"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <input
              required
              minLength={isLogin ? undefined : 8}
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-gray-900 dark:border-gray-700"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 px-4 py-3 font-medium text-white transition hover:bg-gray-700 disabled:opacity-60 dark:bg-white dark:text-gray-900"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}{" "}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="font-semibold text-gray-900 hover:underline dark:text-white"
          >
            {isLogin ? "Create account" : "Sign in"}
          </button>
        </p>
      </div>
    </main>
  );
}
