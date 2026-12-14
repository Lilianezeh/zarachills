import ThemeToggle from "@/components/layout/ThemeToggle";

// Placeholder until the homepage phase.
export default function Home() {
  return (
    <main className="section-pad">
      <div className="container-x flex flex-col items-start gap-6">
        <h1 className="text-4xl font-extrabold md:text-5xl">
          Zarachills <span className="text-highlight">Organic Blends</span>
        </h1>
        <p className="text-dark-200">Site scaffold ready.</p>
        <ThemeToggle />
      </div>
    </main>
  );
}
