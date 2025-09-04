import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { t, Language } from './translations';
import { User, Screen } from '../App';
import { 
  Users, 
  BarChart3, 
  AlertTriangle, 
  TrendingUp,
  Award,
  BookOpen,
  Settings,
  LogOut,
  Bell,
  Calendar,
  Target,
  CheckCircle,
  Clock,
  Download
} from 'lucide-react';

interface TeacherDashboardProps {
  user: User;
  language: Language;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function TeacherDashboard({ user, language, onNavigate, onLogout }: TeacherDashboardProps) {
  const [selectedClass, setSelectedClass] = useState('8A');

  // Mock data for demonstration
  const classStats = {
    totalStudents: 28,
    activeToday: 24,
    completedDrills: 18,
    averageScore: 87,
    totalLessons: 5,
    completedLessons: 142
  };

  const students = [
    { id: 1, name: 'Alex Kumar', progress: 95, score: 92, lastActive: '2 hours ago', badges: 4 },
    { id: 2, name: 'Priya Sharma', progress: 88, score: 89, lastActive: '1 day ago', badges: 3 },
    { id: 3, name: 'Raj Patel', progress: 76, score: 78, lastActive: '3 hours ago', badges: 2 },
    { id: 4, name: 'Anjali Singh', progress: 92, score: 95, lastActive: '1 hour ago', badges: 4 },
    { id: 5, name: 'Dev Gupta', progress: 65, score: 70, lastActive: '2 days ago', badges: 2 },
    { id: 6, name: 'Maya Chen', progress: 89, score: 91, lastActive: '4 hours ago', badges: 3 }
  ];

  const recentActivities = [
    { id: 1, type: 'drill', student: 'Alex Kumar', activity: 'Completed Earthquake Drill', score: 95, time: '10 min ago' },
    { id: 2, type: 'lesson', student: 'Priya Sharma', activity: 'Started Fire Safety Module', time: '25 min ago' },
    { id: 3, type: 'badge', student: 'Anjali Singh', activity: 'Earned First Aid Hero badge', time: '1 hour ago' },
    { id: 4, type: 'drill', student: 'Raj Patel', activity: 'Completed Flood Preparedness Drill', score: 78, time: '2 hours ago' }
  ];

  const upcomingDrills = [
    { id: 1, type: 'Fire Evacuation', date: '2025-09-15', time: '10:00 AM', participants: 28 },
    { id: 2, type: 'Earthquake Response', date: '2025-09-20', time: '2:00 PM', participants: 28 },
    { id: 3, type: 'Flood Safety', date: '2025-09-25', time: '11:00 AM', participants: 28 }
  ];

  const alerts = [
    { id: 1, type: 'warning', message: '5 students have not completed this week\'s drill', priority: 'high' },
    { id: 2, type: 'info', message: 'New safety protocol update available', priority: 'medium' },
    { id: 3, type: 'success', message: 'Class 8A achieved 90% completion rate', priority: 'low' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="bg-green-600 text-white rounded-full p-2">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-green-600">DPRES Teacher Portal</h1>
                <p className="text-sm text-gray-600">{t('welcome', language)}, {user.name}!</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8A">Class 8A</SelectItem>
                  <SelectItem value="8B">Class 8B</SelectItem>
                  <SelectItem value="9A">Class 9A</SelectItem>
                  <SelectItem value="9B">Class 9B</SelectItem>
                </SelectContent>
              </Select>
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
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Students</p>
                  <p className="text-2xl text-green-600">{classStats.totalStudents}</p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Today</p>
                  <p className="text-2xl text-blue-600">{classStats.activeToday}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Score</p>
                  <p className="text-2xl text-yellow-600">{classStats.averageScore}%</p>
                </div>
                <Target className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Drills Completed</p>
                  <p className="text-2xl text-purple-600">{classStats.completedDrills}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="drills">Drills</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.map((activity) => (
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
                            <p className="text-sm">{activity.student}</p>
                            <p className="text-xs text-gray-600">{activity.activity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {activity.score && (
                            <Badge variant="secondary" className="mb-1">
                              {activity.score}%
                            </Badge>
                          )}
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Class Performance Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    <span>Class Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Earthquake Safety</span>
                        <span>92%</span>
                      </div>
                      <Progress value={92} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Fire Safety</span>
                        <span>88%</span>
                      </div>
                      <Progress value={88} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>First Aid</span>
                        <span>85%</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Flood Safety</span>
                        <span>76%</span>
                      </div>
                      <Progress value={76} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Student Progress - {selectedClass}</CardTitle>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm text-blue-600">{student.name.charAt(0)}</span>
                        </div>
                        <div>
                          <h4 className="text-sm">{student.name}</h4>
                          <p className="text-xs text-gray-600">Last active: {student.lastActive}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Progress</p>
                          <p className="text-lg">{student.progress}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Avg Score</p>
                          <p className="text-lg">{student.score}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Badges</p>
                          <div className="flex items-center space-x-1">
                            <Award className="w-4 h-4 text-yellow-600" />
                            <span className="text-lg">{student.badges}</span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drills" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <span>Upcoming Drills</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {upcomingDrills.map((drill) => (
                      <div key={drill.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="text-sm">{drill.type}</h4>
                          <p className="text-xs text-gray-600">{drill.date} at {drill.time}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{drill.participants} students</p>
                          <Button variant="outline" size="sm" className="mt-1">
                            Schedule
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4" variant="outline">
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule New Drill
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Drill Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="text-3xl text-green-600 mb-2">18</div>
                      <div className="text-sm text-gray-600">Drills Completed This Month</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="text-xl text-blue-600">87%</div>
                        <div className="text-xs text-gray-600">Avg Completion</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4">
                        <div className="text-xl text-green-600">24</div>
                        <div className="text-xs text-gray-600">Participated Today</div>
                      </div>
                    </div>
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
                  {alerts.map((alert) => (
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
                          <AlertTriangle className={`w-5 h-5 ${
                            alert.priority === 'high' ? 'text-red-600' :
                            alert.priority === 'medium' ? 'text-yellow-600' :
                            'text-green-600'
                          }`} />
                          <p className="text-sm">{alert.message}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Badge variant={
                            alert.priority === 'high' ? 'destructive' :
                            alert.priority === 'medium' ? 'secondary' :
                            'secondary'
                          }>
                            {alert.priority}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="text-sm mb-2">Emergency Broadcast</h4>
                  <p className="text-sm text-gray-600 mb-3">Send immediate safety alerts to all students and parents</p>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Send Emergency Alert
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}