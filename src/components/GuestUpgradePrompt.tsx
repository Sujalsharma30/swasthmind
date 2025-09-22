import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Eye, EyeOff, Mail, Lock, User, Crown, Star, X } from "lucide-react";
import { toast } from "sonner";

interface GuestUpgradePromptProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showFeaturesList?: boolean;
}

export default function GuestUpgradePrompt({ 
  trigger, 
  open, 
  onOpenChange, 
  showFeaturesList = true 
}: GuestUpgradePromptProps) {
  const { upgradeAccount, user, isGuest } = useAuth();
  const { language } = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Don't render if not a guest
  if (!isGuest) return null;

  async function handleUpgrade(e: React.FormEvent) {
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
      const result = await upgradeAccount(name.trim(), email.trim().toLowerCase(), password);
      
      if (result.success) {
        toast.success(result.message || "Account upgraded successfully!");
        onOpenChange?.(false);
        // Reset form
        setName("");
        setEmail("");
        setPassword("");
        setConfirm("");
        setErrors({});
      } else {
        if (result.errors) {
          setErrors(result.errors);
        } else {
          toast.error(result.message || "Upgrade failed");
        }
      }
    } catch (error) {
      toast.error("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  const getText = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        title: "Upgrade to Full Account",
        description: "Create a permanent account to unlock all features and save your progress",
        fullName: "Full Name",
        email: "Email",
        password: "Password",
        confirmPassword: "Confirm Password",
        upgradeAccount: "Upgrade Account",
        upgrading: "Upgrading...",
        cancel: "Maybe Later",
        preserveNote: "Your chat history and preferences will be preserved",
        features: "Premium Features:",
        feature1: "✓ Save unlimited chat history",
        feature2: "✓ Personalized mental health insights",
        feature3: "✓ Access to premium resources",
        feature4: "✓ Progress tracking and analytics",
        feature5: "✓ Priority customer support",
        limitedAccess: "Limited Guest Access",
        upgradeNow: "Upgrade Now"
      },
      hi: {
        title: "पूर्ण खाते में अपग्रेड करें",
        description: "सभी सुविधाओं को अनलॉक करने और अपनी प्रगति को सहेजने के लिए एक स्थायी खाता बनाएं",
        fullName: "पूरा नाम",
        email: "ईमेल",
        password: "पासवर्ड",
        confirmPassword: "पासवर्ड पुष्टि करें",
        upgradeAccount: "खाता अपग्रेड करें",
        upgrading: "अपग्रेड हो रहा है...",
        cancel: "शायद बाद में",
        preserveNote: "आपका चैट इतिहास और प्राथमिकताएं संरक्षित रहेंगी",
        features: "प्रीमियम सुविधाएं:",
        feature1: "✓ असीमित चैट इतिहास सहेजें",
        feature2: "✓ व्यक्तिगत मानसिक स्वास्थ्य अंतर्दृष्टि",
        feature3: "✓ प्रीमियम संसाधनों तक पहुंच",
        feature4: "✓ प्रगति ट्रैकिंग और एनालिटिक्स",
        feature5: "✓ प्राथमिकता ग्राहक सहायता",
        limitedAccess: "सीमित अतिथि पहुंच",
        upgradeNow: "अभी अपग्रेड करें"
      },
      ur: {
        title: "مکمل اکاؤنٹ میں اپ گریڈ کریں",
        description: "تمام فیچرز کو انلاک کرنے اور اپنی پیش قدمی کو محفوظ کرنے کے لیے ایک مستقل اکاؤنٹ بنائیں",
        fullName: "پورا نام",
        email: "ای میل",
        password: "پاس ورڈ",
        confirmPassword: "پاس ورڈ کی تصدیق کریں",
        upgradeAccount: "اکاؤنٹ اپ گریڈ کریں",
        upgrading: "اپ گریڈ ہو رہا ہے...",
        cancel: "شاید بعد میں",
        preserveNote: "آپ کی چیٹ کی تاریخ اور ترجیحات محفوظ رہیں گی",
        features: "پریمیم خصوصیات:",
        feature1: "✓ لامحدود چیٹ ہسٹری محفوظ کریں",
        feature2: "✓ ذاتی ذہنی صحت کی بصیرت",
        feature3: "✓ پریمیم وسائل تک رسائی",
        feature4: "✓ پیش قدمی کا ٹریکنگ اور تجزیات",
        feature5: "✓ ترجیحی کسٹمر سپورٹ",
        limitedAccess: "محدود مہمان رسائی",
        upgradeNow: "ابھی اپ گریڈ کریں"
      }
    };
    return translations[language || 'en']?.[key] || translations.en[key];
  };

  const dialogContent = (
    <Card className="border-0 shadow-none">
      <CardHeader className="text-center pb-6">
        <div className="flex items-center justify-center mb-4">
          <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full">
            <Crown className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold">{getText('title')}</CardTitle>
        <CardDescription className="text-base">{getText('description')}</CardDescription>
        
        <Alert className="mt-4">
          <Star className="h-4 w-4" />
          <AlertDescription className="text-sm">
            {getText('preserveNote')}
          </AlertDescription>
        </Alert>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {showFeaturesList && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
            <h4 className="font-semibold text-sm text-gray-700 mb-3">{getText('features')}</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div>{getText('feature1')}</div>
              <div>{getText('feature2')}</div>
              <div>{getText('feature3')}</div>
              <div>{getText('feature4')}</div>
              <div>{getText('feature5')}</div>
            </div>
          </div>
        )}

        <form onSubmit={handleUpgrade} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="upgrade-name">{getText('fullName')}</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="upgrade-name"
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
            <Label htmlFor="upgrade-email">{getText('email')}</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="upgrade-email"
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
            <Label htmlFor="upgrade-password">{getText('password')}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="upgrade-password"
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
            <Label htmlFor="upgrade-confirm">{getText('confirmPassword')}</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="upgrade-confirm"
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

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange?.(false)}
              disabled={loading}
            >
              {getText('cancel')}
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {getText('upgrading')}
                </>
              ) : (
                <>
                  <Crown className="mr-2 h-4 w-4" />
                  {getText('upgradeAccount')}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  if (trigger) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          {dialogContent}
        </DialogContent>
      </Dialog>
    );
  }

  // Render as inline card if no trigger provided
  return dialogContent;
}

// Export a simple banner component for promoting upgrade
export function GuestUpgradeBanner() {
  const { isGuest, user } = useAuth();
  const { language } = useSettings();
  const [dismissed, setDismissed] = useState(false);

  if (!isGuest || dismissed) return null;

  const getText = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        title: "You're browsing as a guest",
        description: "Upgrade to save your progress and unlock premium features",
        upgradeNow: "Upgrade Now",
        dismiss: "Dismiss"
      },
      hi: {
        title: "आप एक अतिथि के रूप में ब्राउज़ कर रहे हैं",
        description: "अपनी प्रगति को सहेजने और प्रीमियम सुविधाओं को अनलॉक करने के लिए अपग्रेड करें",
        upgradeNow: "अभी अपग्रेड करें",
        dismiss: "खारिज करें"
      },
      ur: {
        title: "آپ ایک مہمان کے طور پر براؤز کر رہے ہیں",
        description: "اپنی پیش قدمی کو محفوظ کرنے اور پریمیم فیچرز کو انلاک کرنے کے لیے اپ گریڈ کریں",
        upgradeNow: "ابھی اپ گریڈ کریں",
        dismiss: "مسترد کریں"
      }
    };
    return translations[language || 'en']?.[key] || translations.en[key];
  };

  return (
    <Alert className="mb-6 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="p-1 bg-yellow-400 rounded-full mt-1">
            <Crown className="h-3 w-3 text-white" />
          </div>
          <div className="flex-1">
            <div className="font-medium text-yellow-800 text-sm">
              {getText('title')}
            </div>
            <div className="text-yellow-700 text-xs mt-1">
              {getText('description')}
            </div>
            <GuestUpgradePrompt 
              trigger={
                <Button size="sm" className="mt-2 h-7 text-xs bg-yellow-600 hover:bg-yellow-700">
                  <Crown className="mr-1 h-3 w-3" />
                  {getText('upgradeNow')}
                </Button>
              }
            />
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDismissed(true)}
          className="h-8 w-8 p-0 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-100"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </Alert>
  );
}
