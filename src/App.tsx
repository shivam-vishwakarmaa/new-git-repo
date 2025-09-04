import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './components/ThemeProvider';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { StudentDashboard } from './components/StudentDashboard';
import { VirtualDrill } from './components/VirtualDrill';
import { EmergencyAlert } from './components/EmergencyAlert';
import { ChatBot } from './components/ChatBot';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { AlertTriangle, Shield, Users, BookOpen, Globe, LogOut } from 'lucide-react';
import { projectId, publicAnonKey } from './utils/supabase/info';

type AppState = 'landing' | 'dashboard' | 'drill';
type UserRole = 'student' | 'teacher' | 'admin' | 'parent' | 'government';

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
  type: 'earthquake' | 'fire' | 'flood' | 'cyclone';
  severity: 'low' | 'medium' | 'high';
  title: string;
  message: string;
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

  useEffect(() => {
    // Check for existing session
    const savedSession = localStorage.getItem('dpres-session');
    const savedUser = localStorage.getItem('dpres-user');

    if (savedSession && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setAppState('dashboard');
      } catch (error) {
        console.error('Failed to restore session:', error);
        localStorage.removeItem('dpres-session');
        localStorage.removeItem('dpres-user');
      }
    }

    // Load emergency alerts
    loadEmergencyAlerts();

    // Set up alert polling
    const alertInterval = setInterval(loadEmergencyAlerts, 180000); // Check every 3 min

    return () => clearInterval(alertInterval);
  }, []);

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
          type: "earthquake",
          severity: "medium",
          title: "Earthquake Warning",
          message: "A 5.2 magnitude earthquake has been detected. Take precautions.",
          region: "Central Region",
          timestamp: new Date().toISOString(),
          isActive: true
        },
        {
          id: "2",
          type: "fire",
          severity: "high",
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

  const handleAuthSuccess = (userData: any) => {
    setUser(userData.userData || userData.user);
    setShowAuthModal(false);
    setAppState('dashboard');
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
    localStorage.removeItem('dpres-session');
    localStorage.removeItem('dpres-user');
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

  const renderDashboardForRole = () => {
    if (!user) return null;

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
        return <TeacherDashboard user={user} onLogout={handleLogout} />;

      case 'admin':
        return <AdminDashboard user={user} onLogout={handleLogout} />;

      case 'parent':
        return <ParentDashboard user={user} onLogout={handleLogout} />;

      case 'government':
        return <GovernmentDashboard user={user} onLogout={handleLogout} />;

      default:
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <Card className="p-8 text-center max-w-md">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-destructive" />
              <h2 className="text-xl font-semibold mb-2">Dashboard Not Available</h2>
              <p className="text-muted-foreground mb-4">
                The dashboard for role "{user.role}" is currently under development.
              </p>
              <Button onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </Card>
          </div>
        );
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Main Content */}
        {appState === 'landing' && (
          <LandingPage onRoleSelect={handleRoleSelect} />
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
function TeacherDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
              <p className="text-muted-foreground">Welcome, {user.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={onLogout}>Logout</Button>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Class Management</h3>
            <p className="text-muted-foreground mb-4">Manage students and assign modules</p>
            <Button className="w-full">Manage Classes</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Module Creation</h3>
            <p className="text-muted-foreground mb-4">Create custom disaster preparedness content</p>
            <Button className="w-full">Create Module</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Student Progress</h3>
            <p className="text-muted-foreground mb-4">Track student learning and drill performance</p>
            <Button className="w-full">View Analytics</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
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

function GovernmentDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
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
            <Button className="w-full">Manage Alerts</Button>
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