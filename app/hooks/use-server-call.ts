/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type UseServerCallOptions = {
  method?: string;
  headers?: Record<string, string>;
};

type CallApiOptions<TBody> = {
  body?: TBody;
  /**
   * Extra fetch options (e.g. credentials, signal, cache).
   * `method` and `headers` are merged with the hook-level options.
   */
  fetchOptions?: Omit<RequestInit, "method" | "headers" | "body">;
};

export type UseServerCallResult<TResponse> = {
  data: TResponse | null;
  error: string | null;
  loading: boolean;
  /**
   * Calls the configured endpoint.
   * Throws if the request fails (so you can handle errors with try/catch too).
   */
  callApi: <TBody = unknown>(
    options?: CallApiOptions<TBody>,
  ) => Promise<TResponse>;
};

export function useServerCall<TResponse = unknown>(
  url: string,
  options?: UseServerCallOptions,
): UseServerCallResult<TResponse> {
  const method = options?.method ?? "POST";
  const baseHeaders = options?.headers ?? {};

  const [data, setData] = useState<TResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const callApi = useCallback(
    async <TBody>({ body, fetchOptions }: CallApiOptions<TBody> = {}) => {
      const requestId = ++requestIdRef.current;

      // Abort any in-flight request so only the latest call wins.
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const headers: Record<string, string> = { ...baseHeaders };

        const finalInit: RequestInit = {
          method,
          headers,
          signal: controller.signal,
          ...fetchOptions,
        };

        if (body !== undefined) {
          // If the caller passes FormData, do not force JSON headers.
          if (typeof FormData !== "undefined" && body instanceof FormData) {
            (finalInit as any).body = body;
          } else {
            headers["Content-Type"] =
              headers["Content-Type"] ?? "application/json";
            (finalInit as any).body = JSON.stringify(body);
          }
        }

        const res = await fetch(url, finalInit);

        const contentType = res.headers.get("content-type") ?? "";
        const parsed: any = contentType.includes("application/json")
          ? await res.json()
          : await res.text();

        if (!res.ok) {
          const message =
            parsed?.error ??
            parsed?.message ??
            (typeof parsed === "string" ? parsed : res.statusText) ??
            "Request failed";
          throw new Error(message);
        }

        // Only commit state for the latest request.
        if (requestIdRef.current === requestId) {
          setData(parsed as TResponse);
        }
        return parsed as TResponse;
      } catch (e: any) {
        // Ignore aborts (they happen when a new call supersedes the old one).
        if (e?.name === "AbortError") throw e;

        if (requestIdRef.current === requestId) {
          const message =
            typeof e?.message === "string" ? e.message : "Something went wrong";
          setError(message);
        }
        throw e;
      } finally {
        // If a newer call started, keep loading=true until it finishes.
        if (requestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [baseHeaders, method, url],
  );

  return { data, error, loading, callApi };
}
