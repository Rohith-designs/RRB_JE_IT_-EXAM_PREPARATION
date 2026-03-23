export const SupabaseSetupNotice = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div className="max-w-md rounded-lg border bg-white p-6 shadow-sm space-y-3">
      <h1 className="text-lg font-semibold text-gray-900">Supabase is not configured</h1>
      <p className="text-sm text-gray-600">
        Create a <code className="rounded bg-gray-100 px-1">.env</code> file in the project root
        (copy <code className="rounded bg-gray-100 px-1">.env.example</code>) and set{" "}
        <code className="rounded bg-gray-100 px-1">VITE_SUPABASE_URL</code> and{" "}
        <code className="rounded bg-gray-100 px-1">VITE_SUPABASE_ANON_KEY</code> from Supabase
        → Project Settings → API. Then restart <code className="rounded bg-gray-100 px-1">npm run dev</code>.
      </p>
    </div>
  </div>
);
