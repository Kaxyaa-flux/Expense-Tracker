import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Eye, EyeOff, Wallet, Check } from 'lucide-react';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const { signup } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!name) newErrors.name = 'Full name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getPasswordStrength = () => {
    if (!password) return { label: '', color: 'bg-gray-200' };
    
    let score = 0;
    if (password.length > 5) score += 1;
    if (password.length > 9) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (password.length < 6) return { label: 'Weak', color: 'bg-red-500', width: '33.3%' };
    if (score < 4) return { label: 'Fair', color: 'bg-yellow-500', width: '66.6%' };
    return { label: 'Strong', color: 'bg-green-500', width: '100%' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await signup(name, email, password);
      toast({
        title: 'Account created!',
        description: 'Welcome to Spendly. Let\'s set up your profile.',
        type: 'success',
      });
      navigate('/onboarding');
    } catch (err) {
      toast({
        title: 'Sign up failed',
        description: err.message || 'Something went wrong.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Branding */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-primary">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <Wallet className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold tracking-tight text-white">Spendly</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-8 text-white">
            Start your journey to financial freedom.
          </h1>
          <ul className="space-y-4">
            {['Track expenses effortlessly', 'Set smart budgets', 'Get actionable insights', 'Secure and private'].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-lg text-white/70">
                <Check className="h-6 w-6 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="relative z-10 p-6 rounded-xl border-l-4 border-accent" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <p className="text-lg text-white font-medium italic mb-2">
            "Spendly helped me save ₹40,000 in just 3 months!"
          </p>
          <p className="text-sm text-white/70">— Priya S., Mumbai</p>
        </div>

        {/* Abstract shapes */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full opacity-50 blur-3xl bg-black/30" />
        <div className="absolute top-1/4 -right-32 w-80 h-80 rounded-full opacity-30 blur-3xl bg-white/10" />
        <div className="absolute -top-32 -left-32 w-64 h-64 rounded-full opacity-20 blur-2xl bg-accent" />
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-8 my-auto py-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-textPrimary">Create an account</h2>
            <p className="mt-2 text-sm text-textSecondary">
              Already have an account? <Link to="/signin" className="font-medium text-primary hover:text-primary-hover">Sign in instead</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 mt-8">
            <div className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />
                <button
                  type="button"
                  className="absolute right-3 top-[34px] text-textSecondary hover:text-textPrimary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
                {password && (
                  <div className="mt-2 flex items-center justify-between">
                    <div className="h-1.5 w-full bg-border rounded-full overflow-hidden mr-3">
                      <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: strength.width }} />
                    </div>
                    <span className="text-xs text-textSecondary w-12 text-right">{strength.label}</span>
                  </div>
                )}
              </div>
              <Input
                label="Confirm Password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
              />
            </div>

            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-textPrimary">
                I agree to the <a href="#" className="font-medium text-primary hover:text-primary-hover">Terms of Service</a> and <a href="#" className="font-medium text-primary hover:text-primary-hover">Privacy Policy</a>
              </label>
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Create account
            </Button>
            
            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm font-medium leading-6">
                <span className="bg-background px-6 text-textPrimary">Or sign up with</span>
              </div>
            </div>

            <Button variant="secondary" type="button" className="w-full mt-6 flex gap-2">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z" fill="#EA4335" />
                <path d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z" fill="#4285F4" />
                <path d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z" fill="#FBBC05" />
                <path d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.26538 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z" fill="#34A853" />
              </svg>
              Sign up with Google
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
