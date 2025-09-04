import { config } from 'dotenv';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { createClient } from '@supabase/supabase-js';
import * as kv from './kv_store.tsx';

// Load environment variables from .env file
config();

const app = new Hono();

// CORS configuration
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

app.use('*', logger(console.log));

// Initialize Supabase client
console.log('SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? 'Loaded' : 'Not found');
console.log('SUPABASE_SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ? 'Loaded' : 'Not found');

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing required environment variables. Please check your .env file.');
  console.error('SUPABASE_URL:', supabaseUrl);
  console.error('SUPABASE_SERVICE_ROLE_KEY:', supabaseKey);
  Deno.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// User Roles
const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher', 
  ADMIN: 'admin',
  PARENT: 'parent',
  GOVERNMENT: 'government'
};

// Helper function to authenticate user
async function authenticateUser(request: Request) {
  try {
    const accessToken = request.headers.get('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return { user: null, error: 'No access token provided' };
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return { user: null, error: 'Invalid access token' };
    }

    return { user, error: null };
  } catch (error) {
    return { user: null, error: 'Authentication failed' };
  }
}

// User Registration Route
app.post('/make-server-6ebd7e4d/auth/register', async (c) => {
  try {
    const { email, password, name, role, institution, region, parentEmail } = await c.req.json();

    if (!email || !password || !name || !role) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    if (!Object.values(USER_ROLES).includes(role)) {
      return c.json({ error: 'Invalid role' }, 400);
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        role, 
        institution: institution || '',
        region: region || '',
        parentEmail: parentEmail || ''
      },
      email_confirm: true // Auto-confirm for demo purposes
    });

    if (authError) {
      console.log('Auth registration error:', authError);
      return c.json({ error: 'Registration failed: ' + authError.message }, 400);
    }

    // Store additional user data
    const userData = {
      id: authData.user.id,
      email,
      name,
      role,
      institution: institution || '',
      region: region || '',
      parentEmail: parentEmail || '',
      points: 0,
      badges: [],
      level: 1,
      completedLessons: [],
      drillResults: [],
      createdAt: new Date().toISOString(),
      isActive: true
    };

    await kv.set(`user:${authData.user.id}`, userData);

    // Initialize role-specific data
    if (role === USER_ROLES.STUDENT) {
      await kv.set(`student_progress:${authData.user.id}`, {
        totalPoints: 0,
        completedModules: [],
        badges: [],
        level: 1,
        streak: 0,
        lastActivity: new Date().toISOString()
      });
    }

    return c.json({ 
      user: authData.user,
      userData,
      message: 'Registration successful' 
    });

  } catch (error) {
    console.log('Registration error:', error);
    return c.json({ error: 'Registration failed' }, 500);
  }
});

// User Login Route
app.post('/make-server-6ebd7e4d/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password required' }, 400);
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log('Login error:', error);
      return c.json({ error: 'Login failed: ' + error.message }, 401);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({ 
      user: data.user,
      session: data.session,
      userData,
      message: 'Login successful' 
    });

  } catch (error) {
    console.log('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

// Get User Profile
app.get('/make-server-6ebd7e4d/user/profile', async (c) => {
  const { user, error } = await authenticateUser(c.req);
  if (error) {
    return c.json({ error }, 401);
  }

  try {
    const userData = await kv.get(`user:${user.id}`);
    if (!userData) {
      return c.json({ error: 'User data not found' }, 404);
    }

    return c.json({ userData });
  } catch (error) {
    console.log('Get profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Get Disaster Modules
app.get('/make-server-6ebd7e4d/modules', async (c) => {
  try {
    const modules = await kv.get('disaster_modules') || {
      earthquake: {
        id: 'earthquake',
        title: 'Earthquake Safety',
        icon: '🌍',
        difficulty: 'Beginner',
        duration: '15 min',
        points: 100,
        lessons: [
          { id: 1, title: 'Understanding Earthquakes', completed: false },
          { id: 2, title: 'Drop, Cover, Hold', completed: false },
          { id: 3, title: 'Emergency Kit Preparation', completed: false }
        ]
      },
      fire: {
        id: 'fire',
        title: 'Fire Safety',
        icon: '🔥',
        difficulty: 'Beginner',
        duration: '12 min',
        points: 100,
        lessons: [
          { id: 1, title: 'Fire Prevention', completed: false },
          { id: 2, title: 'Evacuation Routes', completed: false },
          { id: 3, title: 'Using Fire Extinguishers', completed: false }
        ]
      },
      flood: {
        id: 'flood',
        title: 'Flood Preparedness',
        icon: '🌊',
        difficulty: 'Intermediate',
        duration: '18 min',
        points: 150,
        lessons: [
          { id: 1, title: 'Flood Warning Signs', completed: false },
          { id: 2, title: 'Safe Evacuation', completed: false },
          { id: 3, title: 'After the Flood', completed: false }
        ]
      },
      cyclone: {
        id: 'cyclone',
        title: 'Cyclone Safety',
        icon: '🌪',
        difficulty: 'Advanced',
        duration: '20 min',
        points: 200,
        lessons: [
          { id: 1, title: 'Cyclone Categories', completed: false },
          { id: 2, title: 'Shelter Preparation', completed: false },
          { id: 3, title: 'Emergency Communication', completed: false }
        ]
      }
    };

    await kv.set('disaster_modules', modules);
    return c.json({ modules: Object.values(modules) });
  } catch (error) {
    console.log('Get modules error:', error);
    return c.json({ error: 'Failed to get modules' }, 500);
  }
});

// Complete Lesson
app.post('/make-server-6ebd7e4d/lesson/complete', async (c) => {
  const { user, error } = await authenticateUser(c.req);
  if (error) {
    return c.json({ error }, 401);
  }

  try {
    const { moduleId, lessonId, score } = await c.req.json();

    // Get current user progress
    const userProgress = await kv.get(`student_progress:${user.id}`) || {
      totalPoints: 0,
      completedModules: [],
      badges: [],
      level: 1,
      streak: 0,
      lastActivity: new Date().toISOString()
    };

    // Add points and update progress
    const pointsEarned = score >= 80 ? 100 : score >= 60 ? 75 : 50;
    userProgress.totalPoints += pointsEarned;
    
    // Check for new badges
    const newBadges = [];
    if (userProgress.totalPoints >= 500 && !userProgress.badges.includes('achiever')) {
      newBadges.push('achiever');
      userProgress.badges.push('achiever');
    }
    if (userProgress.totalPoints >= 1000 && !userProgress.badges.includes('expert')) {
      newBadges.push('expert');
      userProgress.badges.push('expert');
    }

    // Update level
    userProgress.level = Math.floor(userProgress.totalPoints / 200) + 1;

    // Mark lesson as completed
    const completedLesson = `${moduleId}:${lessonId}`;
    if (!userProgress.completedModules.includes(completedLesson)) {
      userProgress.completedModules.push(completedLesson);
    }

    userProgress.lastActivity = new Date().toISOString();

    // Save progress
    await kv.set(`student_progress:${user.id}`, userProgress);

    // Update user data
    const userData = await kv.get(`user:${user.id}`);
    userData.points = userProgress.totalPoints;
    userData.badges = userProgress.badges;
    userData.level = userProgress.level;
    await kv.set(`user:${user.id}`, userData);

    return c.json({ 
      pointsEarned,
      newBadges,
      totalPoints: userProgress.totalPoints,
      level: userProgress.level,
      message: 'Lesson completed successfully'
    });

  } catch (error) {
    console.log('Complete lesson error:', error);
    return c.json({ error: 'Failed to complete lesson' }, 500);
  }
});

// Get Emergency Alerts
app.get('/make-server-6ebd7e4d/alerts', async (c) => {
  try {
    const alerts = await kv.get('emergency_alerts') || [];
    
    // Add sample alerts if none exist
    if (alerts.length === 0) {
      const sampleAlerts = [
        {
          id: '1',
          type: 'earthquake',
          severity: 'high',
          title: 'Earthquake Alert - Delhi NCR',
          message: 'Moderate earthquake detected. Take immediate safety measures.',
          region: 'Delhi',
          timestamp: new Date().toISOString(),
          isActive: true
        },
        {
          id: '2',
          type: 'flood',
          severity: 'medium',
          title: 'Flood Warning - Mumbai',
          message: 'Heavy rainfall expected. Avoid low-lying areas.',
          region: 'Mumbai',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          isActive: true
        }
      ];
      
      await kv.set('emergency_alerts', sampleAlerts);
      return c.json({ alerts: sampleAlerts });
    }

    return c.json({ alerts });
  } catch (error) {
    console.log('Get alerts error:', error);
    return c.json({ error: 'Failed to get alerts' }, 500);
  }
});

// Create Emergency Alert (Government role only)
app.post('/make-server-6ebd7e4d/alerts', async (c) => {
  const { user, error } = await authenticateUser(c.req);
  if (error) {
    return c.json({ error }, 401);
  }

  try {
    const userData = await kv.get(`user:${user.id}`);
    if (userData.role !== USER_ROLES.GOVERNMENT) {
      return c.json({ error: 'Unauthorized - Government role required' }, 403);
    }

    const { type, severity, title, message, region } = await c.req.json();

    const alerts = await kv.get('emergency_alerts') || [];
    const newAlert = {
      id: Date.now().toString(),
      type,
      severity,
      title,
      message,
      region,
      timestamp: new Date().toISOString(),
      isActive: true,
      createdBy: userData.name
    };

    alerts.unshift(newAlert);
    await kv.set('emergency_alerts', alerts);

    return c.json({ alert: newAlert, message: 'Alert created successfully' });

  } catch (error) {
    console.log('Create alert error:', error);
    return c.json({ error: 'Failed to create alert' }, 500);
  }
});

// Get Leaderboard
app.get('/make-server-6ebd7e4d/leaderboard', async (c) => {
  try {
    const leaderboardData = await kv.getByPrefix('student_progress:');
    const users = await kv.getByPrefix('user:');

    const leaderboard = [];
    
    for (const progress of leaderboardData) {
      const userId = progress.key.split(':')[1];
      const user = users.find(u => u.key === `user:${userId}`);
      
      if (user && user.value.role === USER_ROLES.STUDENT) {
        leaderboard.push({
          id: userId,
          name: user.value.name,
          points: progress.value.totalPoints || 0,
          level: progress.value.level || 1,
          badges: progress.value.badges || [],
          institution: user.value.institution || ''
        });
      }
    }

    // Sort by points
    leaderboard.sort((a, b) => b.points - a.points);

    return c.json({ leaderboard: leaderboard.slice(0, 10) });
  } catch (error) {
    console.log('Get leaderboard error:', error);
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

// Submit Virtual Drill Result
app.post('/make-server-6ebd7e4d/drill/submit', async (c) => {
  const { user, error } = await authenticateUser(c.req);
  if (error) {
    return c.json({ error }, 401);
  }

  try {
    const { drillType, score, timeTaken, answers } = await c.req.json();

    const drillResult = {
      id: Date.now().toString(),
      drillType,
      score,
      timeTaken,
      answers,
      timestamp: new Date().toISOString(),
      userId: user.id
    };

    // Save drill result
    const userDrills = await kv.get(`drills:${user.id}`) || [];
    userDrills.push(drillResult);
    await kv.set(`drills:${user.id}`, userDrills);

    // Update user progress
    const userProgress = await kv.get(`student_progress:${user.id}`) || {
      totalPoints: 0,
      completedModules: [],
      badges: [],
      level: 1,
      streak: 0,
      lastActivity: new Date().toISOString()
    };

    // Award points based on drill performance
    const pointsEarned = Math.max(50, score * 2);
    userProgress.totalPoints += pointsEarned;
    userProgress.level = Math.floor(userProgress.totalPoints / 200) + 1;
    userProgress.lastActivity = new Date().toISOString();

    // Check for drill-specific badges
    const newBadges = [];
    if (score >= 90 && !userProgress.badges.includes('drill_master')) {
      newBadges.push('drill_master');
      userProgress.badges.push('drill_master');
    }

    await kv.set(`student_progress:${user.id}`, userProgress);

    // Update user data
    const userData = await kv.get(`user:${user.id}`);
    userData.points = userProgress.totalPoints;
    userData.level = userProgress.level;
    userData.badges = userProgress.badges;
    await kv.set(`user:${user.id}`, userData);

    return c.json({
      drillResult,
      pointsEarned,
      newBadges,
      totalPoints: userProgress.totalPoints,
      level: userProgress.level,
      message: 'Drill completed successfully'
    });

  } catch (error) {
    console.log('Submit drill error:', error);
    return c.json({ error: 'Failed to submit drill' }, 500);
  }
});

// Get Panic Button Info
app.post('/make-server-6ebd7e4d/panic', async (c) => {
  const { user, error } = await authenticateUser(c.req);
  if (error) {
    return c.json({ error }, 401);
  }

  try {
    const { latitude, longitude, emergencyType } = await c.req.json();

    // Log panic button usage
    const panicLog = {
      userId: user.id,
      latitude,
      longitude,
      emergencyType,
      timestamp: new Date().toISOString()
    };

    const panicLogs = await kv.get('panic_logs') || [];
    panicLogs.push(panicLog);
    await kv.set('panic_logs', panicLogs);

    // In a real app, this would trigger emergency services
    return c.json({
      message: 'Emergency alert sent successfully',
      emergencyContacts: [
        { name: 'Emergency Services', number: '112' },
        { name: 'Fire Department', number: '101' },
        { name: 'Police', number: '100' },
        { name: 'Medical Emergency', number: '108' }
      ],
      nearestShelters: [
        { name: 'Community Center', distance: '0.5 km', address: 'Main Street' },
        { name: 'School Shelter', distance: '1.2 km', address: 'Education Block' }
      ]
    });

  } catch (error) {
    console.log('Panic button error:', error);
    return c.json({ error: 'Failed to process panic alert' }, 500);
  }
});

// Health check
app.get('/make-server-6ebd7e4d/health', (c) => {
  return c.json({ status: 'DPRES Server is running', timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);