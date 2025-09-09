import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './components/ThemeProvider';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { VirtualDrill } from './components/VirtualDrill';
import { EmergencyAlert } from './components/EmergencyAlert';
import { ChatBot } from './components/ChatBot';
import { GovernmentManageAlerts } from './components/GovernmentManageAlerts';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { AlertTriangle, Shield, Users, BookOpen, Globe, LogOut } from 'lucide-react';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { Language } from './components/translations';

type AppState = 'landing' | 'dashboard' | 'drill';
type UserRole = 'student' | 'teacher' | 'admin' | 'parent' | 'government';
export type Screen = 'dashboard' | 'profile' | 'settings' | 'analytics' | 'students' | 'alerts';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  institution?: string;
  region?: string;
  points?: number;
  level?: number;
  badges?: string[];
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

function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentDrill, setCurrentDrill] = useState<string | null>(null);
  const [emergencyAlert, setEmergencyAlert] = useState<Alert | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [alertPollingInterval, setAlertPollingInterval] = useState<number>(() => {
    const savedInterval = localStorage.getItem('alertPollingInterval');
    return savedInterval ? parseInt(savedInterval, 10) : 180000;
  });

  useEffect(() => {
    // Clear any corrupted session data first
    const savedSession = localStorage.getItem('dpres-session');
    const savedUser = localStorage.getItem('dpres-user');
    const savedRole = localStorage.getItem('dpres-user-role');

    console.log('Session restoration debug:');
    console.log('savedSession:', savedSession);
    console.log('savedUser:', savedUser);
    console.log('savedRole:', savedRole);

    if (savedSession && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        const sessionData = JSON.parse(savedSession);
        console.log('Parsed userData:', userData);
        console.log('Parsed sessionData:', sessionData);

        // Ensure role is properly set from multiple sources
        let userRole = userData.role || savedRole;

        // If still no role, try to get it from user metadata
        if (!userRole && userData.user_metadata) {
          userRole = userData.user_metadata.role;
        }

        // If still no role, try to get it from the session data
        if (!userRole && sessionData.user && sessionData.user.user_metadata) {
          userRole = sessionData.user.user_metadata.role;
        }

        // If still no role, try to get it from JWT token
        if (!userRole && sessionData.access_token) {
          try {
            const tokenPayload = JSON.parse(atob(sessionData.access_token.split('.')[1]));
            userRole = tokenPayload.role;
          } catch (e) {
            console.warn('Could not extract role from JWT token');
          }
        }

        // If still no role, clear session and redirect to landing
        if (!userRole || userRole === 'undefined' || userRole === '') {
          console.warn('Invalid or missing role, clearing session');
          localStorage.removeItem('dpres-session');
          localStorage.removeItem('dpres-user');
          localStorage.removeItem('dpres-user-role');
          setAppState('landing');
          return;
        }

        // Validate role is one of the expected values
        const validRoles = ['student', 'teacher', 'admin', 'parent', 'government'];
        if (!userRole || !validRoles.includes(userRole)) {
          if (userRole !== undefined) {
            console.error('Invalid user role detected:', userRole);
          } else {
            console.error('Invalid user role detected: userRole is undefined or null');
          }
          localStorage.removeItem('dpres-session');
          localStorage.removeItem('dpres-user');
          localStorage.removeItem('dpres-user-role');
          setAppState('landing');
          return;
        }

        // Update user data with the correct role
        let updatedUserData = { ...userData, role: userRole };

        // Defensive check: if role is still undefined/null, try to extract from nested user_metadata
        if (!updatedUserData.role && updatedUserData.user_metadata && updatedUserData.user_metadata.role) {
          updatedUserData.role = updatedUserData.user_metadata.role;
        }

        setUser(updatedUserData);

        // Update localStorage with corrected data
        localStorage.setItem('dpres-user', JSON.stringify(updatedUserData));
        localStorage.setItem('dpres-user-role', userRole);

        console.log('User session restored successfully with role:', userRole);
        setAppState('dashboard');
      } catch (error) {
        console.error('Failed to restore session:', error);
        // Clear corrupted data
        localStorage.removeItem('dpres-session');
        localStorage.removeItem('dpres-user');
        localStorage.removeItem('dpres-user-role');
        setAppState('landing');
      }
    }

    // Load emergency alerts
    loadEmergencyAlerts();

    // Set up alert polling with configurable interval
    const alertInterval = setInterval(loadEmergencyAlerts, alertPollingInterval);

    return () => clearInterval(alertInterval);
  }, [alertPollingInterval]);

  const loadEmergencyAlerts = async () => {
    try {
      // Comment out the actual fetch
      /*
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6ebd7e4d/alerts`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      const data = await response.json();
      */

      // Use mock data instead
      const mockAlerts = [
        {
          id: "1",
          type: "earthquake" as const,
          icon: "🌍",
          severity: "medium" as const,
          title: "Earthquake Warning",
          message: "A 5.2 magnitude earthquake has been detected. Take precautions.",
          region: "Central Region",
          timestamp: new Date().toISOString(),
          isActive: true
        },
        {
          id: "2",
          type: "fire" as const,
          icon: "🔥",
          severity: "high" as const,
          title: "Fire Alert",
          message: "Forest fire detected in the northern area. Evacuation may be necessary.",
          region: "Northern Region",
          timestamp: new Date().toISOString(),
          isActive: true
        }
      ];

      const data = { alerts: mockAlerts };

      if (data.alerts) {
        setAlerts(data.alerts);

        // Show high severity alerts as emergency popup only if no alert is currently showing
        // and we haven't shown this specific alert before
        if (!emergencyAlert) {
          const highSeverityAlert = data.alerts.find((alert: Alert) =>
            alert.severity === 'high' && alert.isActive && 
            !localStorage.getItem(`alert-dismissed-${alert.id}`)
          );

          if (highSeverityAlert) {
            setEmergencyAlert(highSeverityAlert);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load emergency alerts:', error);
    }
  };

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role as UserRole);
    setShowAuthModal(true);
  };

  const handleStartDrill = (drillType: string) => {
    setCurrentDrill(drillType);
    setAppState('drill');
  };

  const handleDrillComplete = (result: any) => {
    console.log('Drill completed:', result);
    setCurrentDrill(null);
    setAppState('dashboard');
  };

  const handleBackToDashboard = () => {
    setCurrentDrill(null);
    setAppState('dashboard');
  };

  const handleLogout = () => {
    // Force clear all localStorage data to prevent corrupted session issues
    localStorage.clear();
    setUser(null);
    setSelectedRole(null);
    setAppState('landing');
  };

  const handlePanicButton = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;

          const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
          const accessToken = session.access_token || publicAnonKey;

          await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6ebd7e4d/panic`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              latitude,
              longitude,
              emergencyType: emergencyAlert?.type || 'general'
            })
          });

          alert('Emergency alert sent! Help is on the way.');
        });
      } else {
        alert('Geolocation not supported. Please call emergency services directly.');
      }
    } catch (error) {
      console.error('Panic button error:', error);
      alert('Failed to send emergency alert. Please call emergency services.');
    }
  };

  const handleAuthSuccess = (userData: User) => {
    if (!userData.role || userData.role === null || userData.role === undefined) {
      console.error('handleAuthSuccess: userData.role is missing, null, or undefined', userData);
      userData.role = 'student'; // default role fallback
    }
    setUser(userData);
    setAppState('dashboard');
    setShowAuthModal(false);
  };
  
  useEffect(() => {
    if (user && (!user.role || user.role === null || user.role === undefined)) {
      console.error('User role is invalid in user state:', user);
      // Defensive: clear user and session to avoid corrupted state
      localStorage.removeItem('dpres-session');
      localStorage.removeItem('dpres-user');
      localStorage.removeItem('dpres-user-role');
      setUser(null);
      setSelectedRole(null);
      setAppState('landing');
    }
  }, [user]);

  const handleNavigate = (screen: Screen) => {
    console.log('Navigating to:', screen);
    // For now, just log the navigation. In a full implementation, this would handle screen transitions.
  };

  const renderDashboardForRole = () => {
    if (!user) return null;

    if (!user.role) {
      console.error('Invalid user role detected: user.role is undefined or null');
      localStorage.removeItem('dpres-session');
      localStorage.removeItem('dpres-user');
      localStorage.removeItem('dpres-user-role');
      setUser(null);
      setSelectedRole(null);
      setAppState('landing');
      return null;
    }

    switch (user.role) {
      case 'student':
        return (
          <StudentDashboard
            user={user}
            onLogout={handleLogout}
            onStartDrill={handleStartDrill}
            onStartLesson={(moduleId, lessonId) => {
              console.log('Starting lesson:', moduleId, lessonId);
            }}
          />
        );

      case 'teacher':
        return <TeacherDashboard user={user} onLogout={handleLogout} language={language} onNavigate={handleNavigate} />;

      case 'admin':
        return <AdminDashboard user={user} onLogout={handleLogout} alertPollingInterval={alertPollingInterval} setAlertPollingInterval={setAlertPollingInterval} />;

      case 'parent':
        return <ParentDashboard user={user} onLogout={handleLogout} />;

      case 'government':
        return <GovernmentDashboard user={user} onLogout={handleLogout} alertPollingInterval={alertPollingInterval} setAlertPollingInterval={setAlertPollingInterval} />;

      default:
        // Clear corrupted session data and redirect to landing
        console.error('Invalid user role detected:', user.role);
        localStorage.removeItem('dpres-session');
        localStorage.removeItem('dpres-user');
        localStorage.removeItem('dpres-user-role');
        setUser(null);
        setSelectedRole(null);
        setAppState('landing');
        return null;
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Main Content */}
        {appState === 'landing' && (
          <LandingPage onRoleSelect={handleRoleSelect} user={user} />
        )}

        {appState === 'dashboard' && renderDashboardForRole()}

        {appState === 'drill' && currentDrill && (
          <VirtualDrill
            drillType={currentDrill}
            onComplete={handleDrillComplete}
            onBack={handleBackToDashboard}
          />
        )}

        {/* Modals and Overlays */}
        <AuthModal
          isOpen={showAuthModal}
          selectedRole={selectedRole}
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
        />

        <EmergencyAlert
          alert={emergencyAlert}
          onDismiss={() => setEmergencyAlert(null)}
          onPanicButton={handlePanicButton}
        />

        {/* Chat Bot */}
        {user && <ChatBot />}
      </div>
    </ThemeProvider>
  );
}

// Placeholder dashboard components for other roles

function AdminDashboard({ user, onLogout, alertPollingInterval, setAlertPollingInterval }: { user: User; onLogout: () => void; alertPollingInterval: number; setAlertPollingInterval: React.Dispatch<React.SetStateAction<number>> }) {
  const [showManageAlerts, setShowManageAlerts] = useState(false);

  const handleIntervalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value > 0) {
      setAlertPollingInterval(value * 60000);
      localStorage.setItem('alertPollingInterval', (value * 60000).toString());
    }
  };

  if (showManageAlerts) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Manage Administrator Alerts</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setShowManageAlerts(false)}>Back</Button>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>
        <GovernmentManageAlerts />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Administrator Dashboard</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Institution Overview</h3>
            <p className="text-muted-foreground mb-4">Monitor institution-wide preparedness</p>
            <Button className="w-full">View Dashboard</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Emergency Protocols</h3>
            <p className="text-muted-foreground mb-4">Manage emergency procedures and contacts</p>
            <Button className="w-full">Manage Protocols</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Alert Management</h3>
            <p className="text-muted-foreground mb-4">Manage emergency alerts and notifications</p>
            <Button className="w-full" onClick={() => setShowManageAlerts(true)}>Manage Alerts</Button>
            <label className="block mt-4 text-sm font-medium text-muted-foreground">Alert Polling Interval (minutes)</label>
            <input
              type="number"
              min={1}
              value={Math.floor(alertPollingInterval / 60000)}
              onChange={handleIntervalChange}
              className="w-full border rounded px-3 py-2"
            />
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Reports & Analytics</h3>
            <p className="text-muted-foreground mb-4">Generate preparedness reports</p>
            <Button className="w-full">Generate Reports</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ParentDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Parent Dashboard</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Child Progress</h3>
            <p className="text-muted-foreground mb-4">Monitor your child's learning progress</p>
            <Button className="w-full">View Progress</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Emergency Alerts</h3>
            <p className="text-muted-foreground mb-4">Receive real-time emergency notifications</p>
            <Button className="w-full">Alert Settings</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Family Resources</h3>
            <p className="text-muted-foreground mb-4">Access household safety resources</p>
            <Button className="w-full">View Resources</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function GovernmentDashboard({ user, onLogout, alertPollingInterval, setAlertPollingInterval }: { user: User; onLogout: () => void; alertPollingInterval: number; setAlertPollingInterval: React.Dispatch<React.SetStateAction<number>> }) {
  const [showManageAlerts, setShowManageAlerts] = useState(false);

  if (showManageAlerts) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Manage Government Alerts</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setShowManageAlerts(false)}>Back</Button>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>
        <GovernmentManageAlerts />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Government Portal</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Alert Management</h3>
            <p className="text-muted-foreground mb-4">Push region-specific emergency alerts</p>
            <Button className="w-full" onClick={() => setShowManageAlerts(true)}>Manage Alerts</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Regional Reports</h3>
            <p className="text-muted-foreground mb-4">View preparedness reports by region</p>
            <Button className="w-full">View Reports</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Coordination Center</h3>
            <p className="text-muted-foreground mb-4">Coordinate with institutions and responders</p>
            <Button className="w-full">Coordination Hub</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default App;