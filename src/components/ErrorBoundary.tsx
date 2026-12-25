import { Component, useEffect, type ErrorInfo, type ReactNode } from "react";
import { useOnline } from "@/hooks/useOnline";
import { isLoadProblem } from "@/lib/loadProblem";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Pages whose address carries an order reference or an unlock link. Never cut it off. */
const isOrderPage = () => /^\/(payment-success|restore)\/?$/.test(window.location.pathname);

/**
 * Last line of defence.
 *
 * The blueprint app had no error boundary, so a single unexpected value during
 * render (for example a numerology number with no interpretation entry)
 * unmounted the entire tree and left the visitor staring at an empty dark
 * page with no explanation and no way back.
 *
 * This boundary turns any such failure into a readable message plus a working
 * way on. A part of the app that did not load, most often because the visitor
 * went offline, is a different thing from a fault in the app and says so.
 */
class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error:", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return isLoadProblem(error) ? <NotLoaded /> : <Broken error={error} />;
  }
}

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="min-h-screen bg-background flex items-center justify-center px-5">
    <main role="alert" className="relative z-10 text-center max-w-md w-full bg-card/60 border border-primary/20 p-8 rounded-3xl shadow-xl">
      <div aria-hidden="true" className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-full flex items-center justify-center mx-auto mb-6">
        <span className="text-primary font-display text-2xl font-bold">✦</span>
      </div>
      <h1 className="font-display text-2xl text-gradient-gold mb-3">{title}</h1>
      {children}
    </main>
  </div>
);

const DontPayAgain = () =>
  isOrderPage() ? (
    <p className="font-body text-base text-foreground/90 mb-6 leading-relaxed">
      If you have paid, please don't pay again. Your order isn't lost.
    </p>
  ) : null;

const action =
  "w-full min-h-12 px-4 bg-primary text-primary-foreground rounded-xl font-display text-sm tracking-widest uppercase hover:bg-gold-light transition-all duration-300";

const NotLoaded = () => {
  const online = useOnline();

  // Reloading while offline would only show the browser's own error page.
  useEffect(() => {
    const again = () => window.location.reload();
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, []);

  return (
    <Panel title={online ? "This page didn't load completely" : "You're offline"}>
      <p className="font-body text-base text-foreground/85 mb-6 leading-relaxed">
        {online
          ? "A part of it didn't arrive. Loading the page again usually fixes it."
          : "This part needs the internet. Keep this page open: it loads by itself as soon as you're connected again."}
      </p>
      <DontPayAgain />
      {online && (
        <button type="button" onClick={() => window.location.reload()} className={action}>
          Load the page again
        </button>
      )}
    </Panel>
  );
};

const Broken = ({ error }: { error: Error }) => {
  const orderPage = isOrderPage();
  const again = () => {
    // Drop any details in the address so the visitor lands on a clean form,
    // but keep an order reference: it may exist nowhere else.
    if (!orderPage) window.history.replaceState({}, document.title, window.location.pathname);
    window.location.reload();
  };

  return (
    <Panel title={orderPage ? "Something went wrong on this page" : "Something interrupted your reading"}>
      {orderPage ? (
        <DontPayAgain />
      ) : (
        <p className="font-body text-base text-foreground/85 mb-6 leading-relaxed">
          We hit an unexpected problem while drawing your blueprint. Start again and it will recalculate.
        </p>
      )}
      <button type="button" onClick={again} className={action}>
        {orderPage ? "Load the page again" : "Start over"}
      </button>
      <p className="mt-4 font-ui text-sm text-muted-foreground">
        Does it happen again?{" "}
        <a href="https://mysticaldigits.com/contact-us/" className="inline-block py-1 underline underline-offset-2 hover:text-foreground">Contact us</a>.
      </p>
      <details className="mt-3 text-left">
        <summary className="font-ui text-xs text-muted-foreground cursor-pointer">Technical detail</summary>
        <pre className="mt-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words font-mono">
          {error.message}
        </pre>
      </details>
    </Panel>
  );
};

export default ErrorBoundary;
