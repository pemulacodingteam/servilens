"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/masuk/actions";
import { INITIAL_LOGIN_STATE } from "@/lib/admin/schema";

const CONTROL =
  "h-11 w-full rounded-md border border-app-border-control bg-white px-3 text-base app:text-body-sm text-app-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    INITIAL_LOGIN_STATE,
  );

  return (
    <form
      action={formAction}
      aria-busy={pending}
      className="flex flex-col gap-4"
    >
      {state.status === "error" ? (
        <p
          role="alert"
          className="rounded-md border border-danger-border bg-danger-bg px-3 py-2.5 text-body-sm font-semibold text-danger"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-semibold text-app-text">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          className={CONTROL}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-xs font-semibold text-app-text"
        >
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          className={CONTROL}
        />
      </div>

      <button
        type="submit"
        aria-disabled={pending}
        onClick={(event) => {
          if (pending) event.preventDefault();
        }}
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-app-primary px-5 text-body-sm font-semibold text-white transition-colors duration-150 hover:bg-app-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary aria-disabled:opacity-70"
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
