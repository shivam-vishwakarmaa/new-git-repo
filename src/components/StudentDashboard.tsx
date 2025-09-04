import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  BookOpen,
  Trophy,
  Zap,
  Target,
  Play,
  Lock,
  Star,
  Clock,
  Users,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Flame,
  Droplets,
  Mountain,
  Wind,
  Shield
} from 'lucide-react';
import { ConfettiEffect } from './ConfettiEffect';
import { useTheme } from './ThemeProvider';

interface StudentDashboardProps {
  user: any;
  onLogout: () => void;
  onStartDrill: (drillType: string) => void;
  onStartLesson: (moduleId: string, lessonId: string) => void;
}

interface Module {
  id: string;
  title: string;
  icon: string;
  difficulty: string;
  duration: string;
  points: number;
  lessons: Array<{
    id: number;
    title: string;
    completed: boolean;
  }>;
  progress?: number;
}

interface UserProgress {
  totalPoints: number;
  completedModules: string[];
  badges: string[];
  level: number;
  streak: number;
  lastActivity: string;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  points: number;
  level: number;
  badges: string[];
  institution: string;
}

const disasterIcons: Record<string, any> = {
  earthquake: Mountain,
  fire: Flame,
  flood: Droplets,
  cyclone: Wind,
  tornado: Wind,
  tsunami: Droplets,
  chemical: AlertTriangle,
  lockdown: Shield
};

const badgeConfig = {
  achiever: { icon: '🏆', title: 'Achiever', description: '500+ points earned' },
  expert: { icon: '🎓', title: 'Expert', description: '1000+ points earned' },
  drill_master: { icon: '🎯', title: 'Drill Master', description: '90%+ drill score' },
  consistent: { icon: '🔥', title: 'Consistent', description: '7-day streak' },
  helper: { icon: '🤝', title: 'Helper', description: 'Helped classmates' }
};

export function StudentDashboard({ user, onLogout, onStartDrill, onStartLesson }: StudentDashboardProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    totalPoints: 0,
    completedModules: [],
    badges: [],
    level: 1,
    streak: 0,
    lastActivity: new Date().toISOString()
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const { language } = useTheme();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
      const accessToken = session.access_token;

      // Load modules
      const modulesResponse = await fetch('http://localhost:3002/modules', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const modulesData = await modulesResponse.json();
      setModules(modulesData.modules || []);

      // Load user progress
      const progressResponse = await fetch('http://localhost:3002/user/profile', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const progressData = await progressResponse.json();

      if (progressData.userData) {
        setUserProgress({
          totalPoints: progressData.userData.points || 0,
          completedModules: progressData.userData.completedLessons || [],
          badges: progressData.userData.badges || [],
          level: progressData.userData.level || 1,
          streak: 0,
          lastActivity: new Date().toISOString()
        });
      }

      // Load leaderboard
      const leaderboardResponse = await fetch('http://localhost:3002/leaderboard', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const leaderboardData = await leaderboardResponse.json();
      setLeaderboard(leaderboardData.leaderboard || []);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteLesson = async (moduleId: string, lessonId: string) => {
    try {
      const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
      const accessToken = session.access_token;

      const response = await fetch('http://localhost:3002/lesson/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          moduleId,
          lessonId,
          score: 85 // Simulated score
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Update user progress
        setUserProgress(prev => ({
          ...prev,
          totalPoints: data.totalPoints,
          badges: [...new Set([...prev.badges, ...data.newBadges])],
          level: data.level
        }));

        // Show confetti for new achievements
        if (data.newBadges.length > 0) {
          setShowConfetti(true);
        }

        // Reload dashboard data
        loadDashboardData();
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
    }
  };

  const getModuleProgress = (module: Module) => {
    const completedLessons = module.lessons.filter(lesson =>
      userProgress.completedModules.includes(`${module.id}:${lesson.id}`)
    ).length;
    return Math.round((completedLessons / module.lessons.length) * 100);
  };

  const getCurrentUserRank = () => {
    const userIndex = leaderboard.findIndex(entry => entry.id === user.id);
    return userIndex >= 0 ? userIndex + 1 : null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <ConfettiEffect trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-semibold">Welcome back, {user.name}!</h1>
                <p className="text-sm text-muted-foreground">Ready to learn disaster preparedness?</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span className="font-semibold">{userProgress.totalPoints} XP</span>
                </div>
                <div className="text-sm text-muted-foreground">Level {userProgress.level}</div>
              </div>
              <Button variant="outline" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Progress Overview */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Points Card */}
            <Card className="p-6 hover-lift">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{userProgress.totalPoints}</p>
                  <p className="text-sm text-muted-foreground">Total Points</p>
                </div>
              </div>
            </Card>

            {/* Level Card */}
            <Card className="p-6 hover-lift">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">Level {userProgress.level}</p>
                  <p className="text-sm text-muted-foreground">Current Level</p>
                </div>
              </div>
            </Card>

            {/* Badges Card */}
            <Card className="p-6 hover-lift">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{userProgress.badges.length}</p>
                  <p className="text-sm text-muted-foreground">Badges Earned</p>
                </div>
              </div>
            </Card>

            {/* Rank Card */}
            <Card className="p-6 hover-lift">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">#{getCurrentUserRank() || '--'}</p>
                  <p className="text-sm text-muted-foreground">Class Rank</p>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Learning Modules */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Disaster Preparedness Modules</h2>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {modules.length} Available
                </Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {modules.map((module) => {
                  const progress = getModuleProgress(module);
                  const Icon = disasterIcons[module.id] || BookOpen;
                  const isCompleted = progress === 100;

                  return (
                    <Card
                      key={module.id}
                      className="p-6 hover-lift cursor-pointer group"
                      onClick={() => setSelectedModule(selectedModule === module.id ? null : module.id)}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
                          isCompleted
                            ? 'bg-green-100 dark:bg-green-900/20'
                            : 'bg-gray-100 dark:bg-gray-800'
                        }`}>
                          {isCompleted ? <CheckCircle className="w-6 h-6 text-green-600" /> : module.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold group-hover:text-primary transition-colors">
                            {module.title}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Target className="w-3 h-3" />
                              {module.difficulty}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {module.duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Trophy className="w-3 h-3" />
                              {module.points} XP
                            </span>
                          </div>
                        </div>
                        <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${
                          selectedModule === module.id ? 'rotate-90' : ''
                        }`} />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Progress</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>

                      {selectedModule === module.id && (
                        <div className="mt-4 pt-4 border-t animate-fade-in">
                          <h4 className="font-medium mb-3">Lessons:</h4>
                          <div className="space-y-2">
                            {module.lessons.map((lesson, index) => {
                              const isLessonCompleted = userProgress.completedModules.includes(`${module.id}:${lesson.id}`);
                              const isLocked = index > 0 && !userProgress.completedModules.includes(`${module.id}:${module.lessons[index - 1].id}`);

                              return (
                                <div
                                  key={lesson.id}
                                  className={`flex items-center justify-between p-3 rounded-lg ${
                                    isLocked
                                      ? 'bg-gray-50 dark:bg-gray-800/50'
                                      : 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                                  } transition-colors`}
                                >
                                  <div className="flex items-center gap-3">
                                    {isLessonCompleted ? (
                                      <CheckCircle className="w-5 h-5 text-green-600" />
                                    ) : isLocked ? (
                                      <Lock className="w-5 h-5 text-gray-400" />
                                    ) : (
                                      <BookOpen className="w-5 h-5 text-blue-600" />
                                    )}
                                    <span className={`text-sm ${isLocked ? 'text-gray-400' : ''}`}>
                                      {lesson.title}
                                    </span>
                                  </div>
                                  {!isLocked && !isLessonCompleted && (
                                    <Button
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleCompleteLesson(module.id, lesson.id.toString());
                                      }}
                                    >
                                      <Play className="w-3 h-3 mr-1" />
                                      Start
                                    </Button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>

            {/* Virtual Drills */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Virtual Emergency Drills</h2>
                <Badge variant="secondary" className="bg-red-100 text-red-800">
                  Practice Mode
                </Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {[
                  {
                    id: 'earthquake',
                    title: 'Earthquake Drill',
                    description: 'Practice Drop, Cover, and Hold procedures',
                    icon: '🌍',
                    color: 'from-blue-500 to-cyan-500',
                    difficulty: 'Beginner'
                  },
                  {
                    id: 'fire',
                    title: 'Fire Evacuation Drill',
                    description: 'Learn safe evacuation routes and procedures',
                    icon: '🔥',
                    color: 'from-red-500 to-orange-500',
                    difficulty: 'Beginner'
                  },
                  {
                    id: 'flood',
                    title: 'Flood Safety Drill',
                    description: 'Practice flood response and safety measures',
                    icon: '🌊',
                    color: 'from-cyan-500 to-blue-500',
                    difficulty: 'Intermediate'
                  },
                  {
                    id: 'cyclone',
                    title: 'Cyclone Preparedness',
                    description: 'Learn shelter procedures and communication',
                    icon: '🌪',
                    color: 'from-purple-500 to-violet-500',
                    difficulty: 'Advanced'
                  },
                  {
                    id: 'tornado',
                    title: 'Tornado Safety Drill',
                    description: 'Learn tornado detection and shelter procedures',
                    icon: '🌪',
                    color: 'from-gray-500 to-slate-500',
                    difficulty: 'Intermediate'
                  },
                  {
                    id: 'tsunami',
                    title: 'Tsunami Evacuation Drill',
                    description: 'Practice tsunami warning response and evacuation',
                    icon: '🌊',
                    color: 'from-blue-600 to-indigo-600',
                    difficulty: 'Advanced'
                  },
                  {
                    id: 'chemical',
                    title: 'Chemical Spill Response',
                    description: 'Learn chemical hazard recognition and response',
                    icon: '⚠️',
                    color: 'from-yellow-500 to-orange-600',
                    difficulty: 'Advanced'
                  },
                  {
                    id: 'lockdown',
                    title: 'Active Shooter Lockdown',
                    description: 'Practice lockdown procedures for emergencies',
                    icon: '🚪',
                    color: 'from-red-600 to-red-800',
                    difficulty: 'Advanced'
                  }
                ].map((drill) => (
                  <Card key={drill.id} className="p-6 hover-lift group cursor-pointer">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-12 h-12 bg-gradient-to-br ${drill.color} rounded-lg flex items-center justify-center text-2xl`}>
                        {drill.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold group-hover:text-primary transition-colors">
                          {drill.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {drill.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {drill.difficulty}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => onStartDrill(drill.id)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Drill
                    </Button>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Badges */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Your Badges
              </h3>
              {userProgress.badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {userProgress.badges.map((badgeId) => {
                    const badge = badgeConfig[badgeId as keyof typeof badgeConfig];
                    return (
                      <div key={badgeId} className="text-center p-3 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg">
                        <div className="text-2xl mb-1">{badge.icon}</div>
                        <div className="text-xs font-medium">{badge.title}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Award className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Complete lessons and drills to earn badges!</p>
                </div>
              )}
            </Card>

            {/* Leaderboard */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Class Leaderboard
              </h3>
              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((entry, index) => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-3 p-2 rounded-lg ${
                      entry.id === user.id ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : ''
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-yellow-500 text-white' :
                      index === 1 ? 'bg-gray-400 text-white' :
                      index === 2 ? 'bg-orange-600 text-white' :
                      'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{entry.name}</p>
                      <p className="text-xs text-muted-foreground">{entry.points} XP</p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      L{entry.level}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Emergency Contacts
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Study Resources
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Join Study Group
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
