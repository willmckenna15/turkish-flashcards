import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { storedLang } from "./lib/i18n";

const root = createRoot(document.getElementById("root")!);

// Shown instead of a blank page when the app can't start or crashes, so the
// reason is visible on a phone with no developer console.
function Failure({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);
  const tr = storedLang() === "tr";
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-6 shadow-lg shadow-neutral-900/5">
        <h1 className="mb-2 text-lg font-semibold text-neutral-900">
          {tr ? "Bir şeyler ters gitti" : "Something went wrong"}
        </h1>
        <p className="mb-4 break-words rounded-md bg-rose-50 px-3 py-2 font-mono text-xs text-rose-800">
          {message}
        </p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white"
        >
          {tr ? "Yenile" : "Reload"}
        </button>
      </div>
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  render() {
    return this.state.error ? <Failure error={this.state.error} /> : this.props.children;
  }
}

// Imported dynamically so a failure while the app's modules load (such as
// missing Supabase settings, which throws on import) is caught and shown too.
import("./App")
  .then(({ default: App }) => {
    root.render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>
    );
  })
  .catch((error: unknown) => root.render(<Failure error={error} />));
