import { Suspense } from "react";
import OrderForm from "./OrderForm";

export default function Page() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto p-8">Loading…</div>}>
      <OrderForm />
    </Suspense>
  );
}
