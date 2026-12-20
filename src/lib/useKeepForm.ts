"use client";

import { startTransition, useActionState } from "react";

/**
 * Like useActionState, but submits without React's automatic form reset,
 * so typed values stay in place when the server returns an error.
 */
export function useKeepForm<S>(action: (state: Awaited<S>, form: FormData) => S | Promise<S>, initial: Awaited<S>) {
  const [state, run, pending] = useActionState<S, FormData>(action, initial);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, onSubmit };
}
