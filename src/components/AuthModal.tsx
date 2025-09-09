import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { X, User, Mail, Lock, Building, MapPin, Users, Shield, AlertTriangle } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { PrivacyConsentModal } from './PrivacyConsentModal';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AuthModalProps {
  isOpen: boolean;
  selectedRole: string | null;
  onClose: () => void;
  onAuthSuccess: (userData: any) => void;
}

const roleConfig = {
  student: {
    title: 'Student Account',
    icon: User,
    color: 'from-blue-500 to-cyan-500',
    fields: ['name', 'email', 'password', 'institution', 'grade', 'region']
  },
  teacher: {
    title: 'Teacher/Faculty Account',
    icon: Users,
    color: 'from-green-500 to-emerald-500',
    fields: ['name', 'email', 'password', 'institution', 'department', 'region']
  },
  admin: {
    title: 'Administrator Account',
    icon: Shield,
    color: 'from-purple-500 to-violet-500',
    fields: ['name', 'email', 'password', 'institution', 'position', 'region']
  },
  parent: {
    title: 'Parent/Guardian Account',
    icon: Users,
    color: 'from-orange-500 to-red-500',
    fields: ['name', 'email', 'password', 'childName', 'childGrade', 'region']
  },
  government: {
    title: 'Government/Response Team',
    icon: Shield,
    color: 'from-red-500 to-pink-500',
    fields: ['name', 'email', 'password', 'organization', 'designation', 'region']
  }
};

const regions = [
  'Delhi NCR', 'Mumbai', 'Kolkata', 'Chennai', 'Bangalore', 'Hyderabad',
  'Pune', 'Ahmedabad', 'Surat', 'Jaipur', 'Lucknow', 'Kanpur',
  'Nagpur', 'Indore', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara'
];

export function AuthModal({ isOpen, selectedRole, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    institution: '',
    grade: '',
    department: '',
    position: '',
    childName: '',
    childGrade: '',
    organization: '',
    designation: '',
    region: '',
    agreeTerms: false,
    isMinor: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPrivacyConsent, setShowPrivacyConsent] = useState(false);
  const { language } = useTheme();

  if (!isOpen || !selectedRole) return null;

  const config = roleConfig[selectedRole as keyof typeof roleConfig];

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (mode === 'register') {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm password';
      else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      if (!formData.region) newErrors.region = 'Region is required';
      if (!formData.agreeTerms) newErrors.agreeTerms = 'Please agree to terms and conditions';

      // Role-specific validation
      if (selectedRole === 'student' || selectedRole === 'teacher' || selectedRole === 'admin') {
        if (!formData.institution) newErrors.institution = 'Institution is required';
      }
      if (selectedRole === 'parent') {
        if (!formData.childName) newErrors.childName = 'Child name is required';
        if (!formData.childGrade) newErrors.childGrade = 'Child grade is required';
      }
      if (selectedRole === 'government') {
        if (!formData.organization) newErrors.organization = 'Organization is required';
        if (!formData.designation) newErrors.designation = 'Designation is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (mode === 'register') {
      // Check if user is a minor (for students under grade 12)
      const isMinor = selectedRole === 'student' &&
        (formData.grade === '1' || formData.grade === '2' || formData.grade === '3' ||
         formData.grade === '4' || formData.grade === '5' || formData.grade === '6' ||
         formData.grade === '7' || formData.grade === '8' || formData.grade === '9' ||
         formData.grade === '10' || formData.grade === '11');

      setFormData(prev => ({ ...prev, isMinor }));
      setShowPrivacyConsent(true);
      return;
    }

    // Handle login
    await performAuth();
  };

  const performAuth = async () => {
    setLoading(true);
    try {
      // Use local API server directly for authentication
      const url = mode === 'login'
        ? 'http://localhost:3002/auth/login'
        : 'http://localhost:3002/auth/register';

      const payload = mode === 'login'
        ? { email: formData.email, password: formData.password }
        : {
            email: formData.email,
            password: formData.password,
            name: formData.name,
            role: selectedRole,
            institution: formData.institution || formData.organization || '',
            region: formData.region,
            parentEmail: selectedRole === 'student' && formData.isMinor ? formData.email : undefined
          };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Store auth data
      localStorage.setItem('dpres-session', JSON.stringify(data.session || data));
      localStorage.setItem('dpres-user', JSON.stringify(data.userData || data.user));
      localStorage.setItem('dpres-user-role', data.userData?.role || data.user?.user_metadata?.role);

      // Pass the correct userData to onAuthSuccess
      const userData = data.userData || data.user;
      if (!userData.role && data.user?.user_metadata?.role) {
        userData.role = data.user.user_metadata.role;
      }
      onAuthSuccess(userData);
      onClose();

    } catch (error) {
      console.error('Auth error:', error);
      setErrors({ general: error instanceof Error ? error.message : 'Authentication failed' });
    } finally {
      setLoading(false);
    }
  };

  const handlePrivacyConsent = async (consents: Record<string, boolean>) => {
    setShowPrivacyConsent(false);
    await performAuth();
  };

  const renderField = (field: string) => {
    switch (field) {
      case 'name':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>
        );

      case 'email':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
          </div>
        );

      case 'password':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className={errors.password ? 'border-red-500' : ''}
            />
            {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
          </div>
        );

      case 'grade':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor="grade">Grade/Class</Label>
            <Select value={formData.grade} onValueChange={(value) => handleInputChange('grade', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select grade" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(grade => (
                  <SelectItem key={grade} value={grade.toString()}>Grade {grade}</SelectItem>
                ))}
                <SelectItem value="undergraduate">Undergraduate</SelectItem>
                <SelectItem value="postgraduate">Postgraduate</SelectItem>
                <SelectItem value="doctorate">Doctorate</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );

      case 'region':
        return (
          <div key={field} className="space-y-2">
            <Label htmlFor="region">Region</Label>
            <Select value={formData.region} onValueChange={(value) => handleInputChange('region', value)}>
              <SelectTrigger className={errors.region ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map(region => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.region && <p className="text-sm text-red-500">{errors.region}</p>}
          </div>
        );

      default:
        const fieldMap: Record<string, { label: string; placeholder: string }> = {
          institution: { label: 'Institution Name', placeholder: 'Enter institution name' },
          department: { label: 'Department', placeholder: 'Enter department' },
          position: { label: 'Position', placeholder: 'Enter position' },
          childName: { label: 'Child Name', placeholder: 'Enter child name' },
          childGrade: { label: 'Child Grade', placeholder: 'Enter child grade' },
          organization: { label: 'Organization', placeholder: 'Enter organization name' },
          designation: { label: 'Designation', placeholder: 'Enter designation' }
        };

        const fieldConfig = fieldMap[field];
        if (!fieldConfig) return null;

        return (
          <div key={field} className="space-y-2">
            <Label htmlFor={field}>{fieldConfig.label}</Label>
            <Input
              id={field}
              type="text"
              value={(formData as any)[field]}
              onChange={(e) => handleInputChange(field, e.target.value)}
              placeholder={fieldConfig.placeholder}
              className={errors[field] ? 'border-red-500' : ''}
            />
            {errors[field] && <p className="text-sm text-red-500">{errors[field]}</p>}
          </div>
        );
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto animate-fade-in">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${config.color} rounded-lg flex items-center justify-center`}>
                  <config.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{config.title}</h2>
                  <p className="text-sm text-muted-foreground">Secure authentication</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Tabs */}
            <Tabs value={mode} onValueChange={(value) => setMode(value as 'login' | 'register')}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="space-y-4">
                {errors.general && (
                  <Alert className="border-red-500">
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>{errors.general}</AlertDescription>
                  </Alert>
                )}

                <TabsContent value="login" className="space-y-4 mt-0">
                  {renderField('email')}
                  {renderField('password')}
                </TabsContent>

                <TabsContent value="register" className="space-y-4 mt-0">
                  {config.fields.map(field => renderField(field))}

                  {mode === 'register' && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className={errors.confirmPassword ? 'border-red-500' : ''}
                      />
                      {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
                    </div>
                  )}

                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="agreeTerms"
                      checked={formData.agreeTerms}
                      onCheckedChange={(checked) => handleInputChange('agreeTerms', !!checked)}
                      className={errors.agreeTerms ? 'border-red-500' : ''}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="agreeTerms" className="text-sm cursor-pointer">
                        I agree to the Terms of Service and Privacy Policy
                      </Label>
                      {errors.agreeTerms && <p className="text-sm text-red-500">{errors.agreeTerms}</p>}
                    </div>
                  </div>
                </TabsContent>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                  size="lg"
                >
                  {loading ? 'Processing...' : mode === 'login' ? 'Login' : 'Create Account'}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                    className="text-primary hover:underline"
                  >
                    {mode === 'login' ? 'Register here' : 'Login here'}
                  </button>
                </p>
              </div>
            </Tabs>
          </div>
        </Card>
      </div>

      <PrivacyConsentModal
        isOpen={showPrivacyConsent}
        userRole={selectedRole}
        isMinor={formData.isMinor}
        onAccept={handlePrivacyConsent}
        onDecline={() => setShowPrivacyConsent(false)}
      />
    </>
  );
}
