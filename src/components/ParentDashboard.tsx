import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { t, Language } from './translations';
import { User, Screen } from '../App';
import { 
  Heart, 
  ShieldCheck, 
  TrendingUp,
  Award,
  BookOpen,
  Settings,
  LogOut,
  Bell,
  Calendar,
  Target,
  Clock,
  AlertTriangle,
  CheckCircle,
  Users,
  Phone
} from 'lucide-react';

interface ParentDashboardProps {
  user: User;
  language: Language;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function ParentDashboard({ user, language, onNavigate, onLogout }: ParentDashboardProps) {
  const [selectedChild, setSelectedChild] = useState(user.children?.[0]?.id || '1');

  // Mock data for children
  const children = user.children || [
    { id: '1', name: 'Alex Kumar', grade: '8th Grade' },
    { id: '2', name: 'Priya Kumar', grade: '6th Grade' }
  ];

  const getChildData = (childId: string) => {
    if (childId === '1') {
      return {
        progress: 95,
        averageScore: 92,
        lessonsCompleted: 4,
        totalLessons: 5,
        badges: 4,
        lastActive: '2 hours ago',
        recentActivities: [
          { id: 1, type: 'drill', activity: 'Completed Earthquake Drill', score: 95, time: '2 hours ago' },
          { id: 2, type: 'lesson', activity: 'Finished Fire Safety Module', score: 88, time: '1 day ago' },
          { id: 3, type: 'badge', activity: 'Earned First Aid Hero badge', time: '2 days ago' }
        ],
        upcomingDrills: [
          { id: 1, type: 'Fire Evacuation', date: '2025-09-15', time: '10:00 AM' },
          { id: 2, type: 'Earthquake Response', date: '2025-09-20', time: '2:00 PM' }
        ]
      };
    } else {
      return {
        progress: 78,
        averageScore: 85,
        lessonsCompleted: 3,
        totalLessons: 5,
        badges: 2,
        lastActive: '4 hours ago',
        recentActivities: [
          { id: 1, type: 'lesson', activity: 'Started Flood Safety Module', time: '4 hours ago' },
          { id: 2, type: 'drill', activity: 'Completed Fire Safety Drill', score: 82, time: '2 days ago' },
          { id: 3, type: 'badge', activity: 'Earned Fire Safety Champion badge', time: '3 days ago' }
        ],
        upcomingDrills: [
          { id: 1, type: 'Fire Evacuation', date: '2025-09-15', time: '10:00 AM' },
          { id: 2, type: 'First Aid Training', date: '2025-09-18', time: '11:00 AM' }
        ]
      };
    }
  };

  const selectedChildData = getChildData(selectedChild);
  const selectedChildInfo = children.find(child => child.id === selectedChild);

  const safetyAlerts = [
    { id: 1, type: 'info', message: 'School drill scheduled for tomorrow at 10:00 AM', priority: 'medium', time: '2 hours ago' },
    { id: 2, type: 'success', message: 'Alex completed all safety modules this week', priority: 'low', time: '1 day ago' },
    { id: 3, type: 'warning', message: 'Weather alert: Heavy rain expected. Review flood safety tips.', priority: 'high', time: '3 hours ago' }
  ];

  const emergencyContacts = [
    { name: 'School Emergency Line', number: '911-SCHOOL', type: 'school' },
    { name: 'Local Emergency Services', number: '911', type: 'emergency' },
    { name: 'School Nurse', number: '555-0123', type: 'health' },
    { name: 'Principal Office', number: '555-0124', type: 'admin' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="bg-purple-600 text-white rounded-full p-2">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-purple-600">DPRES Parent Portal</h1>
                <p className="text-sm text-gray-600">{t('welcome', language)}, {user.name}!</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <select
                value={selectedChild}
                onChange={(e) => setSelectedChild(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              >
                {children.map(child => (
                  <option key={child.id} value={child.id}>
                    {child.name} ({child.grade})
                  </option>
                ))}
              </select>
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                Alerts (3)
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                {t('settings', language)}
              </Button>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                {t('logout', language)}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Child Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Overall Progress</p>
                  <p className="text-2xl text-purple-600">{selectedChildData.progress}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Average Score</p>
                  <p className="text-2xl text-blue-600">{selectedChildData.averageScore}%</p>
                </div>
                <Target className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Lessons Done</p>
                  <p className="text-2xl text-green-600">{selectedChildData.lessonsCompleted}/{selectedChildData.totalLessons}</p>
                </div>
                <BookOpen className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Badges Earned</p>
                  <p className="text-2xl text-yellow-600">{selectedChildData.badges}</p>
                </div>
                <Award className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="progress" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="progress">Child Progress</TabsTrigger>
            <TabsTrigger value="alerts">Safety Alerts</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="contacts">Emergency</TabsTrigger>
          </TabsList>

          <TabsContent value="progress" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Child Progress Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    <span>{selectedChildInfo?.name}'s Progress</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-600">Last active: {selectedChildData.lastActive}</span>
                      <Badge variant="secondary">Grade {selectedChildInfo?.grade}</Badge>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Overall Progress</span>
                        <span>{selectedChildData.progress}%</span>
                      </div>
                      <Progress value={selectedChildData.progress} className="h-3" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4 text-center">
                        <div className="text-2xl text-blue-600">{selectedChildData.averageScore}%</div>
                        <div className="text-xs text-gray-600">Avg Score</div>
                      </div>
                      <div className="bg-yellow-50 rounded-lg p-4 text-center">
                        <div className="text-2xl text-yellow-600">{selectedChildData.badges}</div>
                        <div className="text-xs text-gray-600">Badges</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm">Subject Progress</h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span>Earthquake Safety</span>
                            <span>95%</span>
                          </div>
                          <Progress value={95} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span>Fire Safety</span>
                            <span>88%</span>
                          </div>
                          <Progress value={88} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span>First Aid</span>
                            <span>92%</span>
                          </div>
                          <Progress value={92} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span>Flood Safety</span>
                            <span>65%</span>
                          </div>
                          <Progress value={65} className="h-2" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-green-600" />
                    <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedChildData.recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div className="flex items-center space-x-3">
                          <div className={`rounded-full p-2 ${
                            activity.type === 'drill' ? 'bg-blue-100 text-blue-600' :
                            activity.type === 'lesson' ? 'bg-green-100 text-green-600' :
                            'bg-yellow-100 text-yellow-600'
                          }`}>
                            {activity.type === 'drill' && <Target className="w-4 h-4" />}
                            {activity.type === 'lesson' && <BookOpen className="w-4 h-4" />}
                            {activity.type === 'badge' && <Award className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-sm">{activity.activity}</p>
                            <p className="text-xs text-gray-600">{activity.time}</p>
                          </div>
                        </div>
                        {activity.score && (
                          <Badge variant="secondary">
                            {activity.score}%
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  <span>Safety Alerts & Notifications</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {safetyAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        alert.priority === 'high' ? 'bg-red-50 border-red-400' :
                        alert.priority === 'medium' ? 'bg-yellow-50 border-yellow-400' :
                        'bg-green-50 border-green-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {alert.type === 'warning' ? (
                            <AlertTriangle className="w-5 h-5 text-orange-600" />
                          ) : alert.type === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Bell className="w-5 h-5 text-blue-600" />
                          )}
                          <div>
                            <p className="text-sm">{alert.message}</p>
                            <p className="text-xs text-gray-600">{alert.time}</p>
                          </div>
                        </div>
                        <Badge variant={
                          alert.priority === 'high' ? 'destructive' :
                          alert.priority === 'medium' ? 'secondary' :
                          'secondary'
                        }>
                          {alert.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span>Upcoming Drills & Events</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedChildData.upcomingDrills.map((drill) => (
                    <div key={drill.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 rounded-full p-2">
                          <ShieldCheck className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="text-sm">{drill.type}</h4>
                          <p className="text-xs text-gray-600">{drill.date} at {drill.time}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contacts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5 text-red-600" />
                  <span>Emergency Contacts</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {emergencyContacts.map((contact, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`rounded-full p-2 ${
                          contact.type === 'emergency' ? 'bg-red-100 text-red-600' :
                          contact.type === 'school' ? 'bg-blue-100 text-blue-600' :
                          contact.type === 'health' ? 'bg-green-100 text-green-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          <Phone className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm">{contact.name}</h4>
                          <p className="text-lg">{contact.number}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Call
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 p-4 bg-red-50 rounded-lg border-l-4 border-red-400">
                  <h4 className="text-sm mb-2 text-red-700">Emergency Procedure</h4>
                  <p className="text-sm text-red-600">
                    In case of an emergency at school, you will be notified immediately. 
                    Please follow the school's emergency procedures and wait for further instructions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}