import { QuickDonationForm } from "@/components/donation/QuickDonationForm";

export function HomeDonationSection() {
  return (
    <section
      id="home-donate"
      aria-labelledby="home-donate-h"
      className="border-y border-brand-action/25 surface-emerald-stage"
    >
      <div className="container-site @container/quick max-lg:px-3 lg:py-8">
        <QuickDonationForm />
      </div>
    </section>
  );
}
