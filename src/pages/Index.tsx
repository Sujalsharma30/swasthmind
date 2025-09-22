import { useState } from "react";
import Navigation from "@/components/Navigation";
import HomePage from "@/components/HomePage";
import AssessmentPage from "@/components/AssessmentPage";
import ChatPage from "@/components/ChatPage";
import ResourcesPage from "@/components/ResourcesPage";
import AppointmentsPage from "@/components/AppointmentsPage";
import { GuestUpgradeBanner } from "@/components/GuestUpgradePrompt";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, LogIn, Crown } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const [activeSection, setActiveSection] = useState('home');
  const { user, continueAsGuest, loading } = useAuth();
  const [guestLoading, setGuestLoading] = useState(false);

  const handleContinueAsGuest = async () => {
    setGuestLoading(true);
    try {
      const result = await continueAsGuest({ language: 'en' });
      if (result.success) {
        // User will be refreshed automatically by useAuth
      } else {
        console.error('Failed to create guest session:', result.message);
      }
    } catch (error) {
      console.error('Guest session error:', error);
    } finally {
      setGuestLoading(false);
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomePage onSectionChange={setActiveSection} />;
      case 'assessment':
        return <AssessmentPage onSectionChange={setActiveSection} />;
      case 'chat':
        return <ChatPage />;
      case 'resources':
        return <ResourcesPage />;
      case 'appointments':
        return <AppointmentsPage />;
      case 'community':
        return (
          <div className="min-h-screen bg-gradient-soft flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-foreground mb-4">Peer Support Community</h1>
              <p className="text-lg text-muted-foreground">Coming Soon!</p>
            </div>
          </div>
        );
      default:
        return <HomePage onSectionChange={setActiveSection} />;
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading SwasthMind...</p>
        </div>
      </div>
    );
  }

  // Show welcome screen for unauthenticated users
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full">
                <Crown className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Welcome to SwasthMind</CardTitle>
            <CardDescription className="text-base">
              Your AI-powered mental health companion. Get personalized support, assessments, and resources.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Link to="/signup" className="block">
                <Button className="w-full" size="lg">
                  <UserPlus className="mr-2 h-5 w-5" />
                  Create Account
                </Button>
              </Link>
              
              <Link to="/login" className="block">
                <Button variant="outline" className="w-full" size="lg">
                  <LogIn className="mr-2 h-5 w-5" />
                  Sign In
                </Button>
              </Link>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">OR</span>
                </div>
              </div>
              
              <Button 
                variant="secondary" 
                className="w-full" 
                size="lg"
                onClick={handleContinueAsGuest}
                disabled={guestLoading}
              >
                {guestLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    Creating guest session...
                  </>
                ) : (
                  'Continue as Guest'
                )}
              </Button>
            </div>
            
            <div className="text-xs text-center text-muted-foreground mt-4">
              <p><strong>Guest Mode:</strong> Limited features, 24-hour session</p>
              <p><strong>Account:</strong> Full access, unlimited usage, saved progress</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show the main app for authenticated users (including guests)
  return (
    <div className="min-h-screen bg-background">
      <Navigation activeSection={activeSection} onSectionChange={setActiveSection} />
      <div className="container mx-auto px-4 pt-4">
        <GuestUpgradeBanner />
      </div>
      {renderSection()}
    </div>
  );
};

export default Index;