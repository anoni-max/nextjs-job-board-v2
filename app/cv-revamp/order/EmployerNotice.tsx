import Link from "next/link";

export default function EmployerNotice() {
  return (
    <main className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4">💼</div>
      <h1 className="text-2xl font-bold">This service is for Job Seekers</h1>
      <p className="mt-3 text-gray-600">
        The CV Revamp service is available with a <strong>Job Seeker</strong> account.
        Your employer account stays exactly as it is — we won't change your role.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/register?role=SEEKER&callbackUrl=%2Fcv-revamp%2Forder"
          className="rounded-lg bg-emerald-600 px-6 py-3 text-white font-semibold hover:bg-emerald-700"
        >
          Create a Job Seeker account
        </Link>
        <Link
          href="/signin?callbackUrl=%2Fcv-revamp%2Forder"
          className="rounded-lg bg-gray-900 px-6 py-3 text-white font-semibold hover:bg-gray-800"
        >
          Sign in with a Job Seeker account
        </Link>
      </div>
      <p className="mt-6">
        <Link href="/cv-revamp" className="text-sm text-gray-500 hover:underline">
          ← Back to CV Revamp
        </Link>
      </p>
    </main>
  );
}
