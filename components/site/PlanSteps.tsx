import { plans } from "@/components/site/content";

const heights = ["lg:h-12", "lg:h-20", "lg:h-28"];

/** Les trois formules présentées en escalier, sans animation. */
export default function PlanSteps() {
  return (
    <ol className="mt-10 grid items-end gap-4 lg:grid-cols-3 lg:gap-2">
      {plans.map((plan, i) => (
        <li key={plan.name} className="lg:text-center">
          <div className="border-l-4 border-[#1F2F96] pl-4 lg:border-l-0 lg:px-4 lg:py-3">
            <h3 className="text-xl font-bold text-[#1F2F96]">{plan.name}</h3>
            <p className="mt-1 text-[#454B5C] lg:min-h-24">{plan.summary}</p>
          </div>
          <div aria-hidden="true" className={`hidden rounded-t-2xl bg-[#DCE1F6] lg:block ${heights[i]}`} />
        </li>
      ))}
    </ol>
  );
}
