import { Component, type ReactNode, useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { AuthView } from "@daveyplate/better-auth-ui"

class AuthPageErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-md rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-100">
          Something went wrong while loading auth. Please refresh and try again.
        </div>
      )
    }

    return this.props.children
  }
}

export default function AuthPage() {
  const { pathname } = useParams()
  const [networkError, setNetworkError] = useState<string | null>(null)

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = String(event.reason ?? "")
      if (reason.includes("NetworkError") || reason.includes("Failed to fetch")) {
        setNetworkError("Unable to reach the server. Please check if backend is running on http://localhost:3000.")
      }
    }

    window.addEventListener("unhandledrejection", handleUnhandledRejection)
    return () => window.removeEventListener("unhandledrejection", handleUnhandledRejection)
  }, [])

  return (
    <main className="relative z-10 min-h-[80vh] p-6 flex flex-col justify-center items-center">
      {networkError && (
        <div className="mb-4 w-full max-w-md rounded-xl border border-amber-300/40 bg-amber-500/10 p-4 text-sm text-amber-100">
          {networkError}
        </div>
      )}
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900/70 p-2 shadow-xl">
        <AuthPageErrorBoundary>
          <AuthView pathname={pathname} classNames={{ base: "relative z-10 bg-transparent ring-0 shadow-none" }} />
        </AuthPageErrorBoundary>
      </div>
    </main>
  )
}
