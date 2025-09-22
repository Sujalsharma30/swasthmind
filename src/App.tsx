import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { SettingsProvider } from "@/hooks/useSettings";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Loading component
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-gray-600">Loading SwasthMind...</p>
      </div>
    </div>
  );
}

// Enhanced protected route component
function ProtectedRoute({ 
  children, 
  requireAuth = false,
  allowGuest = true,
  allowUnauthenticated = false
}: { 
  children: JSX.Element;
  requireAuth?: boolean;
  allowGuest?: boolean;
  allowUnauthenticated?: boolean;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  // No user at all
  if (!user) {
    // If unauthenticated access is allowed (like home page with guest option), show the page
    if (allowUnauthenticated) {
      return children;
    }
    
    // Otherwise redirect to login with the attempted URL
    const redirectTo = location.pathname !== '/' ? location.pathname + location.search : undefined;
    const searchParams = redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : '';
    return <Navigate to={`/login${searchParams}`} replace />;
  }
  
  // User authentication required but user is guest
  if (requireAuth && user.type === 'guest' && !allowGuest) {
    return <Navigate to="/signup" replace />;
  }
  
  return children;
}

// Public route component (only for login/signup)
function PublicRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  if (user) {
    // Check for redirect parameter
    const searchParams = new URLSearchParams(location.search);
    const redirectTo = searchParams.get('redirect');
    
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }
    
    return <Navigate to="/" replace />;
  }
  
  return children;
}

// Router component with navigation handling
function AppRouter() {
  const { user, loading } = useAuth();
  const [isNavigating, setIsNavigating] = useState(false);
  
  // Handle navigation state
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Don't show reload warning for guests or during loading
      return undefined;
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [user]);
  
  if (loading && !user) {
    return <LoadingScreen />;
  }
  
  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      <Route 
        path="/signup" 
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        } 
      />
      
      {/* Protected routes */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute allowGuest={true} allowUnauthenticated={true}>
            <Index />
          </ProtectedRoute>
        } 
      />
      
      {/* Example: Routes that require full authentication */}
      {/* <Route 
        path="/premium" 
        element={
          <ProtectedRoute requireAuth={true} allowGuest={false}>
            <PremiumPage />
          </ProtectedRoute>
        } 
      /> */}
      
      {/* Catch all route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <SettingsProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </AuthProvider>
        </SettingsProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
