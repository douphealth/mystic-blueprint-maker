/** Shown wherever this browser still waits for a payment to be confirmed. */
const PendingPurchaseNotice = () => (
  <p role="status" className="mx-auto mb-5 max-w-md rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-ui text-sm leading-relaxed text-foreground/90">
    A checkout from this browser is still being confirmed. If you have already paid, please don't pay again.{" "}
    <a href="/payment-success" className="inline-flex min-h-11 items-center text-primary underline underline-offset-2">Check my payment</a>
  </p>
);

export default PendingPurchaseNotice;
