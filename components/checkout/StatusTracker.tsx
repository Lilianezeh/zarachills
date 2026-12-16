import { CheckIcon, PackageIcon, TruckIcon } from "@/components/icons";
import { type OrderStatus, trackerProgress } from "@/lib/order-status";

const STEPS = [
  { icon: CheckIcon, label: "Confirmed" },
  { icon: PackageIcon, label: "Processing" },
  { icon: TruckIcon, label: "Delivered" },
];

/** The old confirmation page's "Order Status" card. */
export default function StatusTracker({ status }: { status: Exclude<OrderStatus, "cancelled"> }) {
  const { done, width } = trackerProgress(status);
  return (
    <div className="card p-8 mb-8">
      <h2 className="font-heading text-xl font-bold text-dark-600 mb-6">Order Status</h2>
      <div className="flex items-center justify-between relative">
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-100" />
        <div className="absolute top-6 left-0 h-0.5 bg-primary-500 transition-all" style={{ width }} />
        {STEPS.map((step, i) => (
          <div key={step.label} className="relative flex flex-col items-center gap-2 z-10">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                i < done ? "bg-primary-500 text-white" : "bg-gray-100 text-dark-200"
              }`}
            >
              <step.icon className="h-5 w-5" />
            </div>
            <span className={`text-sm font-medium ${i < done ? "text-primary-600" : "text-dark-200"}`}>{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
