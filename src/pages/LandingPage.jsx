import { Link } from 'react-router-dom'
import {
  FiCheckCircle,
  FiZap,
  FiLayers,
  FiLock,
  FiArrowRight,
} from 'react-icons/fi'

const features = [
  {
    icon: FiCheckCircle,
    title: 'Stay on top of everything',
    description:
      'Capture tasks the moment they pop into your head and tick them off with a satisfying click.',
  },
  {
    icon: FiZap,
    title: 'Fast by design',
    description:
      'A snappy, keyboard-friendly interface that never gets in the way of getting things done.',
  },
  {
    icon: FiLayers,
    title: 'Organize with ease',
    description:
      'Group, prioritize, and filter your tasks so the right work always rises to the top.',
  },
  {
    icon: FiLock,
    title: 'Private & secure',
    description:
      'Your tasks are yours alone, protected with secure authentication out of the box.',
  },
]

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
        <FiCheckCircle className="h-5 w-5" />
      </span>
      <span className="text-xl font-bold tracking-tight">TaskFlow</span>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link
            to="/auth"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
          >
            Log In
          </Link>
          <Link
            to="/auth"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
          >
            Get Started
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl px-6">
        <section className="flex flex-col items-center py-16 text-center sm:py-24">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
            <FiZap className="h-4 w-4" />
            Simple task tracking that just works
          </span>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Organize your work,
            <span className="text-brand-600"> calm your mind.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-600 dark:text-slate-400">
            TaskFlow helps you capture tasks, focus on what matters, and finish
            your day with a clear head. No clutter, no friction.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3 text-base font-semibold text-white shadow-soft transition hover:bg-brand-700"
            >
              Get Started
              <FiArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-7 py-3 text-base font-semibold text-slate-700 shadow-soft transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Log In
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="pb-24">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Everything you need, nothing you don&apos;t
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Thoughtfully designed features to keep you moving.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft transition hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mb-24">
          <div className="rounded-2xl bg-brand-600 px-8 py-14 text-center shadow-soft">
            <h2 className="text-3xl font-bold text-white">
              Ready to get organized?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-brand-100">
              Join TaskFlow today and take control of your to-do list.
            </p>
            <Link
              to="/auth"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-base font-semibold text-brand-700 shadow-soft transition hover:bg-brand-50"
            >
              Get Started Free
              <FiArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} TaskFlow. Built for focus.</p>
      </footer>
    </div>
  )
}
