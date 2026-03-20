export default function Loading() {
  return (
    <div className="flex flex-1 items-start justify-center bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-3 py-6 dark:from-zinc-950 dark:via-zinc-950 dark:to-black">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-200 bg-white/70 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 bg-white/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-sm">
              <span className="text-xs font-bold tracking-wide">AI</span>
            </div>
            <div>
              <div className="h-3 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="mt-2 h-2.5 w-56 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 opacity-70" />
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>

        <div className="flex h-[70vh] min-h-[520px] flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`flex ${i === 2 ? "justify-end" : "justify-start"}`}>
                  <div className={`flex w-full max-w-[85%] gap-3 ${i === 2 ? "flex-row-reverse" : "flex-row"}`}>
                    <div className="shrink-0">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-2xl ${i === 2 ? "bg-zinc-900" : "bg-zinc-100"} ${i === 2 ? "text-transparent" : "text-transparent"} dark:bg-zinc-800`}
                      />
                    </div>
                    <div
                      className={`rounded-2xl border px-4 py-3 ${i === 2 ? "border-zinc-900/10 bg-zinc-900" : "border-zinc-200 bg-white"} dark:border-zinc-800 dark:bg-zinc-950/40`}
                    >
                      <div className="space-y-2">
                        <div
                          className={`h-2.5 ${i === 0 ? "w-4/5" : i === 1 ? "w-3/5" : "w-2/3"} animate-pulse rounded bg-zinc-200 dark:bg-zinc-800`}
                        />
                        <div
                          className={`h-2.5 ${i === 0 ? "w-3/5" : i === 1 ? "w-4/5" : "w-3/4"} animate-pulse rounded bg-zinc-200 dark:bg-zinc-800`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-start">
                <div className="flex w-full max-w-[85%] gap-3">
                  <div className="shrink-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
                  </div>
                  <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="flex items-center gap-1">
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: "0ms" }} />
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: "160ms" }} />
                        <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: "320ms" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-8" />
            </div>
          </div>

          <div className="border-t border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <div className="h-12 w-full animate-pulse rounded-2xl border border-zinc-200 bg-white/90 dark:border-zinc-800 dark:bg-zinc-950/50" />
              </div>
              <div className="h-[44px] w-[108px] animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
