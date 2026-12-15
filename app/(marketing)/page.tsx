'use client';

import Link from 'next/link';

import { useLandingAnimation } from '@/lib/hooks/useLandingAnimation.hook';
import Header from '@/components/Header';

const FEATURES = [
  {
    title: 'Typed API layer',
    body: 'Services return ApiResponse<T> and never throw. Hooks branch on success, validate with zod, and own loading/error state.',
  },
  {
    title: 'Theming built in',
    body: 'Brand tokens live in one CSS file. Light and dark mode work out of the box — no hardcoded colours in components.',
  },
  {
    title: 'SEO ready',
    body: 'Metadata, canonicals, Open Graph, sitemap, and robots are generated from a single config in constants/seo.constants.ts.',
  },
] as const;

const primaryCta =
  'inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 sm:w-auto';
const secondaryCta =
  'inline-flex w-full items-center justify-center rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-primary-soft sm:w-auto';

export default function HomePage() {
  const scope = useLandingAnimation();

  return (
    <div ref={scope} className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="relative flex flex-col items-center overflow-hidden px-2 pt-14 pb-16 text-center sm:px-6 sm:pt-20 sm:pb-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary-soft blur-[100px]"
          />
          <p className="hero-item relative inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold tracking-widest text-primary uppercase">
            Web App Starter
          </p>
          <h1 className="hero-item relative mt-6 max-w-3xl text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Ship your next app on a solid foundation
          </h1>
          <p className="hero-item relative mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
            Next.js 16, TypeScript strict, HeroUI, TanStack Query, and a
            lint-enforced four-layer architecture — so features stay boring and
            predictable.
          </p>
          <div className="hero-item relative mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link href="/login" className={primaryCta}>
              Sign in
            </Link>
            <Link href="/profile" className={secondaryCta}>
              View profile
            </Link>
          </div>
        </section>

        {/* Features */}
        <section aria-label="Features" className="reveal pb-16 sm:pb-20">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li
                key={feature.title}
                className="rounded-2xl border border-border bg-background p-6 shadow-sm transition hover:border-primary/40 hover:shadow"
              >
                <h2 className="text-base font-semibold sm:text-lg">
                  {feature.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {feature.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Demo CTA */}
        <section className="reveal mb-16 rounded-3xl border border-border bg-primary-soft px-4 py-10 text-center sm:mb-20 sm:px-8 sm:py-12">
          <h2 className="text-xl font-semibold text-balance sm:text-2xl">
            Try the demo account
          </h2>
          <dl className="mx-auto mt-5 grid max-w-sm grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background px-4 py-3">
              <dt className="text-xs tracking-wide text-muted uppercase">
                Username
              </dt>
              <dd className="mt-1 font-mono font-medium break-all">emilys</dd>
            </div>
            <div className="rounded-xl border border-border bg-background px-4 py-3">
              <dt className="text-xs tracking-wide text-muted uppercase">
                Password
              </dt>
              <dd className="mt-1 font-mono font-medium break-all">
                emilyspass
              </dd>
            </div>
          </dl>
          <Link href="/login" className={`${primaryCta} mt-6`}>
            Get started
          </Link>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted sm:px-6">
        Web App Starter — built with Next.js, HeroUI, and Tailwind CSS.
      </footer>
    </div>
  );
}
