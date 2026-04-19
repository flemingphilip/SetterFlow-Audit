import Link from 'next/link';

export default function RootPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <span className="eyebrow">SetterFlow AI</span>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-4 mb-6 leading-tight">
          Audit hosting service for
          <br />
          SetterFlow AI Revenue Audits.
        </h1>
        <p className="text-text-muted mb-10 leading-relaxed">
          If you&rsquo;ve completed an audit, check your email for your unique report link.
          Otherwise, head back to the main site.
        </p>
        <Link href="https://setterflow.ai" className="btn-ghost">
          Go to setterflow.ai
        </Link>
      </div>
    </main>
  );
}
