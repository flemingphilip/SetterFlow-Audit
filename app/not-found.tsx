import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <span className="eyebrow">Report Not Found</span>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-4 mb-6 leading-tight">
          This audit link isn&rsquo;t valid.
        </h1>
        <p className="text-text-muted mb-8 leading-relaxed">
          Reports are stored for 90 days. If yours has expired or you&rsquo;ve mistyped the URL,
          you&rsquo;ll need to retake the audit.
        </p>
        <Link href="https://setterflow.ai" className="btn-ghost">
          Go to setterflow.ai
        </Link>
      </div>
    </main>
  );
}
