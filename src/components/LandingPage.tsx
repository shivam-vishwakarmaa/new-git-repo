import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

import {
  Shield,
  Users,
  Globe,
  BookOpen,
  Award,
  AlertTriangle,
  Sun,
  Moon,
  Languages,
  Eye,
  ChevronRight,
  Play,
  Zap
} from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { AccessibilityPanel } from './AccessibilityPanel';

interface LandingPageProps {
  onRoleSelect: (role: string) => void;
  user: any;
}

interface Alert {
  id: string;
  type: 'earthquake' | 'flood' | 'cyclone' | 'fire';
  icon: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  region: string;
  timestamp: string;
  isActive: boolean;
}

export function LandingPage({ onRoleSelect, user }: LandingPageProps) {
  const { theme, language, toggleTheme, setLanguage } = useTheme();

    const [showDemo, setShowDemo] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const [showAccessibility, setShowAccessibility] = useState(false);
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);

  const translations = {
    en: {
      title: 'Disaster Preparedness & Response Education System',
      subtitle: 'Building resilient communities through interactive learning and preparedness training',
      whyMatters: 'Why Disaster Preparedness Matters',
      whyDescription: 'Every year, millions of people are affected by natural disasters. Being prepared can save lives, reduce injuries, and minimize property damage.',
      features: {
        interactive: 'Interactive Learning',
        interactiveDesc: 'Gamified modules with virtual drills and real-time feedback',
        community: 'Community-Driven',
        communityDesc: 'Connect schools, families, and emergency responders',
        evidence: 'Evidence-Based',
        evidenceDesc: 'Curriculum developed with disaster management experts',
        accessible: 'Accessible Design',
        accessibleDesc: 'Multi-language support and accessibility features'
      },
      selectRole: 'Select Your Role to Continue',
      roles: {
        student: 'Student',
        studentDesc: 'K-12 & Higher Education',
        teacher: 'Teacher/Faculty',
        teacherDesc: 'Manage classes and assign modules',
        admin: 'School Administrator',
        adminDesc: 'Institution-wide dashboard and analytics',
        parent: 'Parent/Guardian',
        parentDesc: 'Monitor child\'s progress and receive alerts',
        government: 'Government/Response Team',
        governmentDesc: 'NDMA, Education Ministry, Local Response'
      },
      liveAlerts: 'Live Regional Alerts',
      resources: 'Official Resources',
      ndma: 'NDMA Guidelines',
      imd: 'IMD Weather Updates',
      privacy: 'Privacy Policy',
      accessibility: 'Accessibility',
      getStarted: 'Get Started',
      demo: 'Watch Demo'
    },
    hi: {
      title: 'आपदा तैयारी और प्रतिक्रिया शिक्षा प्रणाली',
      subtitle: 'इंटरैक्टिव सीखने और तैयारी प्रशिक्षण के माध्यम से लचीले समुदायों का निर्माण',
      whyMatters: 'आपदा तैयारी क्यों जरूरी है',
      whyDescription: 'हर साल लाखों लोग प्राकृतिक आपदाओं से प्रभावित होते हैं। तैयार रहना जीवन बचा सकता है।',
      features: {
        interactive: 'इंटरैक्टिव सीखना',
        interactiveDesc: 'वर्चुअल ड्रिल और रीयल-टाइम फीडबैक के साथ गेमिफाइड मॉड्यूल',
        community: 'समुदाय-आधारित',
        communityDesc: 'स्कूलों, परिवारों और आपातकालीन प्रतिक्रियाकर्ताओं को जोड़ें',
        evidence: 'सबूत-आधारित',
        evidenceDesc: 'आपदा प्रबंधन विशेषज्ञों द्वारा विकसित पाठ्यक्रम',
        accessible: 'सुलभ डिज़ाइन',
        accessibleDesc: 'बहु-भाषा समर्थन और अभिगम्यता सुविधाएं'
      },
      selectRole: 'जारी रखने के लिए अपनी भूमिका चुनें',
      liveAlerts: 'लाइव क्षेत्रीय अलर्ट',
      resources: 'आधिकारिक संसाधन',
      ndma: 'NDMA दिशानिर्देश',
      imd: 'IMD मौसम अपडेट',
      privacy: 'गोपनीयता नीति',
      accessibility: 'अभिगम्यता',
      getStarted: 'शुरू करें',
      demo: 'डेमो देखें',
      roles: {
        student: 'छात्र',
        studentDesc: 'K-12 और उच्च शिक्षा',
        teacher: 'शिक्षक/फैकल्टी',
        teacherDesc: 'कक्षाएं प्रबंधित करें और मॉड्यूल असाइन करें',
        admin: 'स्कूल प्रशासक',
        adminDesc: 'संस्थान-व्यापी डैशबोर्ड और विश्लेषण',
        parent: 'अभिभावक/संरक्षक',
        parentDesc: 'बच्चे की प्रगति की निगरानी करें और अलर्ट प्राप्त करें',
        government: 'सरकार/प्रतिक्रिया टीम',
        governmentDesc: 'NDMA, शिक्षा मंत्रालय, स्थानीय प्रतिक्रिया'
      }
    },
    pa: {
      title: 'ਆਫ਼ਤ ਤਿਆਰੀ ਅਤੇ ਜਵਾਬੀ ਸਿੱਖਿਆ ਪ੍ਰਣਾਲੀ',
      subtitle: 'ਇੰਟਰਐਕਟਿਵ ਸਿੱਖਣ ਅਤੇ ਤਿਆਰੀ ਸਿਖਲਾਈ ਰਾਹੀਂ ਮਜ਼ਬੂਤ ਭਾਈਚਾਰੇ ਬਣਾਉਣਾ',
      whyMatters: 'ਆਫ਼ਤ ਦੀ ਤਿਆਰੀ ਕਿਉਂ ਜ਼ਰੂਰੀ ਹੈ',
      whyDescription: 'ਹਰ ਸਾਲ ਲੱਖਾਂ ਲੋਕ ਕੁਦਰਤੀ ਆਫ਼ਤਾਂ ਤੋਂ ਪ੍ਰਭਾਵਿਤ ਹੁੰਦੇ ਹਨ। ਤਿਆਰ ਰਹਿਣਾ ਜ਼ਿੰਦਗੀਆਂ ਬਚਾ ਸਕਦਾ ਹੈ।',
      features: {
        interactive: 'ਇੰਟਰਐਕਟਿਵ ਸਿੱਖਣਾ',
        interactiveDesc: 'ਵਰਚੁਅਲ ਡ੍ਰਿਲ ਅਤੇ ਰੀਅਲ-ਟਾਈਮ ਫੀਡਬੈਕ ਨਾਲ ਗੇਮੀਫਾਈਡ ਮਾਡਿਊਲ',
        community: 'ਸਮੁਦਾਇ-ਆਧਾਰਿਤ',
        communityDesc: 'ਸਕੂਲਾਂ, ਪਰਿਵਾਰਾਂ ਅਤੇ ਐਮਰਜੈਂਸੀ ਰਿਸਪੌਂਡਰਾਂ ਨੂੰ ਜੋੜੋ',
        evidence: 'ਸਬੂਤ-ਆਧਾਰਿਤ',
        evidenceDesc: 'ਆਫ਼ਤ ਪ੍ਰਬੰਧਨ ਮਾਹਿਰਾਂ ਦੁਆਰਾ ਵਿਕਸਿਤ ਪਾਠਕ੍ਰਮ',
        accessible: 'ਸੁਲਭ ਡਿਜ਼ਾਈਨ',
        accessibleDesc: 'ਬਹੁ-ਭਾਸ਼ਾ ਸਮਰਥਨ ਅਤੇ ਅਭਿਗਮਤਾ ਸੁਵਿਧਾਵਾਂ'
      },
      selectRole: 'ਜਾਰੀ ਰੱਖਣ ਲਈ ਆਪਣੀ ਭੂਮਿਕਾ ਚੁਣੋ',
      liveAlerts: 'ਲਾਈਵ ਖੇਤਰੀ ਅਲਰਟ',
      resources: 'ਆਧਿਕਾਰਿਕ ਸਰੋਤ',
      ndma: 'NDMA ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼',
      imd: 'IMD ਮੌਸਮ ਅਪਡੇਟ',
      privacy: 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
      accessibility: 'ਅਭਿਗਮਤਾ',
      getStarted: 'ਸ਼ੁਰੂ ਕਰੋ',
      demo: 'ਡੈਮੋ ਦੇਖੋ',
      roles: {
        student: 'ਵਿਦਿਆਰਥੀ',
        studentDesc: 'K-12 ਅਤੇ ਉੱਚ ਸਿੱਖਿਆ',
        teacher: 'ਅਧਿਆਪਕ/ਫੈਕਲਟੀ',
        teacherDesc: 'ਕਲਾਸਾਂ ਦਾ ਪ੍ਰਬੰਧਨ ਕਰੋ ਅਤੇ ਮਾਡਿਊਲ ਸੌਂਪੋ',
        admin: 'ਸਕੂਲ ਪ੍ਰਸ਼ਾਸਕ',
        adminDesc: 'ਸੰਸਥਾ-ਵਿਆਪੀ ਡੈਸ਼ਬੋਰਡ ਅਤੇ ਵਿਸ਼ਲੇਸ਼ਣ',
        parent: 'ਮਾਪੇ/ਸੰਰੱਖਣਹਾਰ',
        parentDesc: 'ਬੱਚੇ ਦੀ ਪ੍ਰਗਤੀ ਦੀ ਨਿਗਰਾਨੀ ਕਰੋ ਅਤੇ ਅਲਰਟ ਪ੍ਰਾਪਤ ਕਰੋ',
        government: 'ਸਰਕਾਰ/ਪ੍ਰਤੀਕਿਰਿਆ ਟੀਮ',
        governmentDesc: 'NDMA, ਸਿੱਖਿਆ ਮੰਤਰਾਲਾ, ਸਥਾਨਕ ਪ੍ਰਤੀਕਿਰਿਆ'
      }
    }
  };

  const t = translations[language as keyof typeof translations] || translations.en;

  const [liveAlerts, setLiveAlerts] = React.useState<Alert[]>([]);

  React.useEffect(() => {
    async function fetchAlerts() {
      try {
        const response = await fetch('http://localhost:3002/api/alerts');
        if (!response.ok) {
          throw new Error('Failed to fetch alerts');
        }
        const data = await response.json();
        setLiveAlerts(data);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      }
    }
    fetchAlerts();
  }, []);

  // Function to update alerts - only Government role can update
  const updateLiveAlerts = (newAlerts: typeof liveAlerts) => {
    setLiveAlerts(newAlerts);
  };

  // Expose updateLiveAlerts to global for Government dashboard or API to call
  React.useEffect(() => {
    (window as any).updateLiveAlerts = updateLiveAlerts;
  }, []);

  useEffect(() => {
    if (liveAlerts.length > 0) {
      const timer = setInterval(() => {
        setCurrentAlertIndex((prev) => (prev + 1) % liveAlerts.length);
      }, 4000);

      return () => clearInterval(timer);
    }
  }, [liveAlerts.length]);

  const currentAlert = liveAlerts.length > 0 ? liveAlerts[currentAlertIndex] : null;

  const roles = [
    {
      id: 'student',
      title: t.roles?.student || 'Student',
      description: t.roles?.studentDesc || 'K-12 & Higher Education',
      icon: BookOpen,
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'teacher',
      title: t.roles?.teacher || 'Teacher/Faculty',
      description: t.roles?.teacherDesc || 'Manage classes and assign modules',
      icon: Users,
      color: 'bg-green-500',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      id: 'admin',
      title: t.roles?.admin || 'School Administrator',
      description: t.roles?.adminDesc || 'Institution-wide dashboard and analytics',
      icon: Shield,
      color: 'bg-purple-500',
      gradient: 'from-purple-500 to-violet-500'
    },
    {
      id: 'parent',
      title: t.roles?.parent || 'Parent/Guardian',
      description: t.roles?.parentDesc || 'Monitor child\'s progress and receive alerts',
      icon: Users,
      color: 'bg-orange-500',
      gradient: 'from-orange-500 to-red-500'
    },
    {
      id: 'government',
      title: t.roles?.government || 'Government/Response Team',
      description: t.roles?.governmentDesc || 'NDMA, Education Ministry, Local Response',
      icon: Globe,
      color: 'bg-red-500',
      gradient: 'from-red-500 to-pink-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-foreground">DPRES</h1>
                <p className="text-xs text-muted-foreground">Disaster Preparedness System</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Selector */}
              <div className="flex border rounded-lg overflow-hidden">
                {['en', 'hi', 'pa'].map((lang) => (
                  <Button
                    key={lang}
                    variant={language === lang ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setLanguage(lang as any)}
                    className="px-3 py-1 text-xs"
                  >
                    {lang.toUpperCase()}
                  </Button>
                ))}
              </div>

              {/* Theme Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                className="p-2"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </Button>

              {/* Accessibility */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAccessibility(true)}
                className="p-2"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Live Alert Banner */}
      {currentAlert && (
        <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 animate-slide-in">
          <div className="container mx-auto px-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{currentAlert.icon}</span>
                  <div>
                    <h3 className="font-semibold text-sm">{currentAlert.title}</h3>
                    <p className="text-xs opacity-90">{currentAlert.message}</p>
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {currentAlert.region}
              </Badge>
            </div>
          </div>
        </div>
      )}

      <main className="container mx-auto px-6 py-12">

        {/* Hero Section */}
        <section className="text-center mb-16 animate-fade-in">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              {t.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {t.subtitle}
            </p>

            <div className="flex items-center justify-center gap-4 mb-8">
              <Button size="lg" className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                <Play className="w-5 h-5 mr-2" />
                {t.getStarted}
              </Button>
            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
             onClick={() => setShowVideo(!showVideo)}>
              <Zap className="w-5 h-5 mr-2" />
              {t.demo}
                </Button>
              </div>
            {/* Inline Video */}
            {showVideo && (
              <div className="relative max-w-4xl mx-auto aspect-video mt-4">
                <button
                  onClick={() => setShowVideo(false)}
                  className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 shadow hover:bg-gray-200 z-10"
                >
                  × Close
                 </button>

           { /* Google Drive video */}
        <div className="aspect-video">
          <iframe
            className="w-full h-full rounded-lg"
            src="https://drive.google.com/file/d/1qpExyE-cpxAwxR9bhmIOgV7HCpl-q3HD/preview"
            allow="autoplay"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
            )}
            </div>
             </section>

        {/* Why Disaster Preparedness Matters */}
        <section className="mb-16">
          <Card className="p-8 hover-lift">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                  {t.whyMatters}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {t.whyDescription}
                </p>

</div>

             <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">150M+</div>
                    <div className="text-sm text-muted-foreground">People affected annually</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">40%</div>
                    <div className="text-sm text-muted-foreground">Risk reduction with training</div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="w-50 h-100 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900 rounded-lg flex items-center justify-center">
                  <div className="text-6xl opacity-50">🌍</div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
              </div>
            </Card>

        </section>

        {/* Features Grid */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: BookOpen,
                title: t.features?.interactive || 'Interactive Learning',
                description: t.features?.interactiveDesc || 'Gamified modules with virtual drills',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                icon: Users,
                title: t.features?.community || 'Community-Driven',
                description: t.features?.communityDesc || 'Connect schools and families',
                color: 'from-green-500 to-emerald-500'
              },
              {
                icon: Award,
                title: t.features?.evidence || 'Evidence-Based',
                description: t.features?.evidenceDesc || 'Expert-developed curriculum',
                color: 'from-purple-500 to-violet-500'
              },
              {
                icon: Globe,
                title: t.features?.accessible || 'Accessible Design',
                description: t.features?.accessibleDesc || 'Multi-language support',
                color: 'from-orange-500 to-red-500'
              }
            ].map((feature, index) => (
              <Card key={index} className="p-6 hover-lift group">
                <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>

        </section>

        {/* Role Selection */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{t.selectRole}</h2>
            <p className="text-muted-foreground">Choose your role to access personalized features and content</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map((role) => (
              <Card
                key={role.id}
                className="p-6 hover-lift cursor-pointer group transition-all duration-300"
                onClick={() => onRoleSelect(role.id)}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${role.gradient} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <role.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{role.title}</h3>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Footer Links */}
        <section>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                {t.resources || 'Official Resources'}
              </h3>
              <div className="space-y-2">
                <a href="#" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t.ndma || 'NDMA Guidelines'}
                </a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t.imd || 'IMD Weather Updates'}
                </a>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Privacy & Security
              </h3>
              <div className="space-y-2">
                <a href="#" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  {t.privacy || 'Privacy Policy'}
                </a>
                <button
                  onClick={() => setShowAccessibility(true)}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors text-left"
                >
                  {t.accessibility || 'Accessibility'}
                </button>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                {t.liveAlerts || 'Live Regional Alerts'}
              </h3>
              <div className="space-y-2">
                {liveAlerts.slice(0, 2).map((alert, index) => (
                  <div key={index} className="text-sm text-muted-foreground">
                    <span className="mr-2">{alert.icon}</span>
                    {alert.region}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </main>

      {showDemo && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
    onClick={() => setShowDemo(false)} // click outside closes modal
  >
    <div
      className="bg-white rounded-2xl shadow-lg max-w-3xl w-full p-4 relative"
      onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
    >
      {/* Close button */}
      <button
        onClick={() => setShowDemo(false)}
        className="absolute top-3 right-3 text-gray-700 hover:text-red-500 text-2xl font-bold"
      >
        ×
      </button>

      {/* Google Drive video */}
      <div className="aspect-video">
        <iframe
          className="w-full h-full rounded-lg"
          src="https://drive.google.com/file/d/1qpExyE-cpxAwxR9bhmIOgV7HCpl-q3HD/preview"
          allow="autoplay"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  </div>
)}

    <AccessibilityPanel
        isOpen={showAccessibility}
        onClose={() => setShowAccessibility(false)}
      />
    </div>
  );
}
