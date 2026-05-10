import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, useLocation, Navigate, Link } from "react-router-dom";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import { AuthProvider } from "./contexts/AuthContext";
import { useTheme } from "./hooks/useTheme";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { Toaster } from "@/components/ui/sonner";
import { ShieldAlert } from "lucide-react";

const Vault = lazy(() => import("./pages/Vault"));
const Share = lazy(() => import("./pages/Share"));
const Request = lazy(() => import("./pages/Request"));
const Docs = lazy(() => import("./pages/Docs"));
const About = lazy(() => import("./pages/About"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Settings = lazy(() => import("./pages/Settings"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground px-6">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-8">
        <ShieldAlert className="w-10 h-10 text-primary" />
      </div>
      <h1 className="text-6xl font-mono font-bold phosphor-text-bright mb-4">404</h1>
      <p className="text-lg text-muted-foreground mb-2">This vault doesn't exist</p>
      <p className="text-sm text-muted-foreground/60 mb-8">The page you're looking for has been revoked or never existed.</p>
      <Link to="/app" className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
        Back to app
      </Link>
    </div>
  );
}

function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}

export default function App() {
  useTheme();
  return (
    <ErrorBoundary>
    <AuthProvider>
      <TooltipProvider>
        <ScrollManager />
<Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<Home />} />
          <Route path="/app/vault" element={<Suspense fallback={<PageLoader />}><Vault /></Suspense>} />
          <Route path="/s/:id" element={<Suspense fallback={<PageLoader />}><Share /></Suspense>} />
          <Route path="/r/:slug" element={<Suspense fallback={<PageLoader />}><Request /></Suspense>} />
          <Route path="/docs" element={<Suspense fallback={<PageLoader />}><Docs /></Suspense>} />
          <Route path="/about" element={<Suspense fallback={<PageLoader />}><About /></Suspense>} />
          <Route path="/terms" element={<Suspense fallback={<PageLoader />}><Terms /></Suspense>} />
          <Route path="/privacy" element={<Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
          <Route path="/settings" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
          <Route path="/login" element={<Navigate to="/app" replace />} />
          <Route path="/signup" element={<Navigate to="/app" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster position="top-center" expand={false} richColors />
      </TooltipProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}
