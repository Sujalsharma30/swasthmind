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
import { Loader2, Eye, EyeOff, Mail, Lock, User, UserPlus } from "lucide-react";
import { toast } from "sonner";

export default function Signup() {
  const nav = useNavigate();
  const location = useLocation();
  const { signup, continueAsGuest, user, loading: authLoading, isGuest } = useAuth();
  
  // Get redirect URL from query params
  const searchParams = new URLSearchParams(location.search);
  const redirectTo = searchParams.get('redirect') || '/';
  const { language } = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Redirect if already logged in as user
  useEffect(() => {
    if (!authLoading && user && user.type === 'user') {
      nav("/");
    }
  }, [user, authLoading, nav]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    
    // Client-side validation
    const newErrors: any = {};
    if (!name.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (name.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters long";
    }
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }
    
    if (!confirm) {
      newErrors.confirm = "Please confirm your password";
    } else if (password !== confirm) {
      newErrors.confirm = "Passwords do not match";
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const result = await signup(name.trim(), email.trim().toLowerCase(), password);
      
      if (result.success) {
        toast.success(result.message || "Account created successfully");
        nav(redirectTo);
      } else {
        if (result.errors) {
          setErrors(result.errors);
        } else {
          toast.error(result.message || "Signup failed");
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
        title: isGuest ? "Upgrade Your Account" : "Create Account",
        description: isGuest 
          ? "Convert your guest session to a full account to save your progress"
          : "Join SwasthMind to get personalized mental health support",
        fullName: "Full Name",
        email: "Email",
        password: "Password",
        confirmPassword: "Confirm Password",
        createAccount: isGuest ? "Upgrade Account" : "Create Account",
        creating: isGuest ? "Upgrading..." : "Creating...",
        continueAsGuest: "Continue as Guest",
        haveAccount: "Already have an account?",
        signIn: "Sign in",
        or: "OR",
        upgradeNote: "Your chat history and preferences will be preserved."
      },
      hi: {
        title: isGuest ? "अपना खाता अपग्रेड करें" : "खाता बनाएं",
        description: isGuest 
          ? "अपनी प्रगति को सहेजने के लिए अपने अतिथि सत्र को पूर्ण खाते में बदलें"
          : "व्यक्तिगत मानसिक स्वास्थ्य सहायता प्राप्त करने के लिए SwasthMind में शामिल हों",
        fullName: "पूरा नाम",
        email: "ईमेल",
        password: "पासवर्ड",
        confirmPassword: "पासवर्ड पुष्टि करें",
        createAccount: isGuest ? "खाता अपग्रेड करें" : "खाता बनाएं",
        creating: isGuest ? "अपग्रेड हो रहा है..." : "बना रहे हैं...",
        continueAsGuest: "मेहमान के रूप में जारी रखें",
        haveAccount: "पहले से खाता है?",
        signIn: "साइन इन करें",
        or: "या",
        upgradeNote: "आपका चैट इतिहास और प्राथमिकताएं संरक्षित रहेंगी।"
      },
      ur: {
        title: isGuest ? "اپنا اکاؤنٹ اپ گریڈ کریں" : "اکاؤنٹ بنائیں",
        description: isGuest 
          ? "اپنی پیش قدمی کو محفوظ کرنے کے لیے اپنے مہمان سیشن کو مکمل اکاؤنٹ میں تبدیل کریں"
          : "ذاتی ذہنی صحت کی مدد حاصل کرنے کے لیے SwasthMind میں شامل ہوں",
        fullName: "پورا نام",
        email: "ای میل",
        password: "پاس ورڈ",
        confirmPassword: "پاس ورڈ کی تصدیق کریں",
        createAccount: isGuest ? "اکاؤنٹ اپ گریڈ کریں" : "اکاؤنٹ بنائیں",
        creating: isGuest ? "اپ گریڈ ہو رہا ہے..." : "بنا رہے ہیں...",
        continueAsGuest: "مہمان کے طور پر جاری رکھیں",
        haveAccount: "پہلے سے اکاؤنٹ ہے؟",
        signIn: "سائن ان کریں",
        or: "یا",
        upgradeNote: "آپ کی چیٹ تاریخ اور ترجیحات محفوظ رہیں گی۔"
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">{getText('title')}</CardTitle>
          <CardDescription>{getText('description')}</CardDescription>
          {isGuest && (
            <Alert>
              <AlertDescription className="text-sm">
                {getText('upgradeNote')}
              </AlertDescription>
            </Alert>
          )}
        </CardHeader>
        
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{getText('fullName')}</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="name"
                  type="text"
                  placeholder={getText('fullName')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`pl-10 ${errors.fullName ? 'border-red-500' : ''}`}
                  disabled={loading}
                />
              </div>
              {errors.fullName && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.fullName}</AlertDescription>
                </Alert>
              )}
            </div>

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

            <div className="space-y-2">
              <Label htmlFor="confirm">{getText('confirmPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder={getText('confirmPassword')}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`pl-10 pr-10 ${errors.confirm ? 'border-red-500' : ''}`}
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirm(!showConfirm)}
                  disabled={loading}
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
              {errors.confirm && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.confirm}</AlertDescription>
                </Alert>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {getText('creating')}
                </>
              ) : (
                getText('createAccount')
              )}
            </Button>
          </form>

          {!isGuest && (
            <>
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
            </>
          )}

          <div className="text-center text-sm text-muted-foreground">
            {getText('haveAccount')}{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              {getText('signIn')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
