import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Loader2, Eye, EyeOff, Mail, Lock, UserPlus } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const nav = useNavigate();
  const location = useLocation();
  const { login, continueAsGuest, user, loading: authLoading } = useAuth();
  
  // Get redirect URL from query params
  const searchParams = new URLSearchParams(location.search);
  const redirectTo = searchParams.get('redirect') || '/';
  const { language } = useSettings();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      nav("/");
    }
  }, [user, authLoading, nav]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    
    // Client-side validation
    const newErrors: any = {};
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!password) {
      newErrors.password = "Password is required";
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const result = await login(email.trim().toLowerCase(), password);
      
      if (result.success) {
        toast.success(result.message || "Login successful");
        nav(redirectTo);
      } else {
        if (result.errors) {
          setErrors(result.errors);
        } else {
          toast.error(result.message || "Login failed");
        }
      }
    } catch (error) {
      toast.error("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleContinueAsGuest() {
    setLoading(true);
    try {
      const result = await continueAsGuest({
        language: language || 'en'
      });
      
      if (result.success) {
        toast.success(result.message || "Welcome! You're browsing as a guest.");
        nav(redirectTo);
      } else {
        toast.error(result.message || "Failed to create guest session");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const getText = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        title: "Sign in to SwasthMind",
        description: "Enter your credentials to access your account",
        email: "Email",
        password: "Password",
        signIn: "Sign In",
        signingIn: "Signing in...",
        continueAsGuest: "Continue as Guest",
        noAccount: "Don't have an account?",
        signUp: "Sign up",
        or: "OR"
      },
      hi: {
        title: "SwasthMind में साइन इन करें",
        description: "अपने खाते तक पहुंचने के लिए अपनी जानकारी दर्ज करें",
        email: "ईमेल",
        password: "पासवर्ड",
        signIn: "साइन इन",
        signingIn: "साइन इन हो रहा है...",
        continueAsGuest: "मेहमान के रूप में जारी रखें",
        noAccount: "खाता नहीं है?",
        signUp: "साइन अप",
        or: "या"
      },
      ur: {
        title: "SwasthMind میں سائن ان کریں",
        description: "اپنے اکاؤنٹ تک رسائی کے لیے اپنی تفصیلات داخل کریں",
        email: "ای میل",
        password: "پاس ورڈ",
        signIn: "سائن ان",
        signingIn: "سائن ان ہو رہا ہے...",
        continueAsGuest: "مہمان کے طور پر جاری رکھیں",
        noAccount: "اکاؤنٹ نہیں ہے؟",
        signUp: "سائن اپ",
        or: "یا"
      }
    };
    return translations[language || 'en']?.[key] || translations.en[key];
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">{getText('title')}</CardTitle>
          <CardDescription>{getText('description')}</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{getText('email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder={getText('email')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                  disabled={loading}
                />
              </div>
              {errors.email && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.email}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{getText('password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={getText('password')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`pl-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
              {errors.password && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.password}</AlertDescription>
                </Alert>
              )}
            </div>

            {errors.account && (
              <Alert variant="destructive">
                <AlertDescription>{errors.account}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {getText('signingIn')}
                </>
              ) : (
                getText('signIn')
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">{getText('or')}</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleContinueAsGuest}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="mr-2 h-4 w-4" />
            )}
            {getText('continueAsGuest')}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            {getText('noAccount')}{' '}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              {getText('signUp')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
