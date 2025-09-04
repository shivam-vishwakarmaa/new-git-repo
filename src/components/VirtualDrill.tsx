import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import {
  Timer,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Award,
  Target,
  Zap,
  ChevronRight,
  Home,
  Flame,
  Waves,
  Wind,
  Activity,
  Clock,
  Trophy,
  Star,
  TrendingUp,
  Users,
  Shield,
  MapPin,
  Eye,
  Ear,
  Move,
  Search,
  Heart,
  Thermometer,
  Droplets,
  CloudRain,
  CloudSnow,
  Sun,
  Moon,
  Zap as Lightning,
  Building,
  Building2,
  Siren,
  Radiation,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Sparkles,
  PartyPopper,
  Lightbulb,
  HelpCircle,
  SkipForward,
  Shuffle,
  BarChart3,
  TrendingDown,
  Wifi,
  WifiOff,
  Battery,
  BatteryLow,
  Smartphone,
  Monitor,
  Keyboard,
  Mouse,
  EyeOff,
  Volume2 as SoundOn,
  VolumeX as SoundOff
} from 'lucide-react';
import { ConfettiEffect } from './ConfettiEffect';

interface VirtualDrillProps {
  drillType: string;
  onComplete: (result: DrillResult) => void;
  onBack: () => void;
}

interface DrillQuestion {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  timeLimit: number;
  scenarioIcon?: any;
  visualHint?: string;
}

interface DrillResult {
  drillType: string;
  score: number;
  timeTaken: number;
  answers: Array<{
    questionId: string;
    selectedAnswer: number;
    correct: boolean;
    timeSpent: number;
  }>;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

interface DrillProgress {
  drillType: string;
  currentQuestionIndex: number;
  selectedAnswer: number | null;
  showExplanation: boolean;
  answers: Array<{
    questionId: string;
    selectedAnswer: number;
    correct: boolean;
    timeSpent: number;
    points: number;
  }>;
  timeLeft: number;
  totalTimeSpent: number;
  points: number;
  streak: number;
  maxStreak: number;
  achievements: Achievement[];
  lastSaved: number;
}

interface DrillAnalytics {
  drillType: string;
  totalAttempts: number;
  bestScore: number;
  bestTime: number;
  averageScore: number;
  averageTime: number;
  totalTimeSpent: number;
  totalCorrect: number;
  totalQuestions: number;
  lastCompleted: number;
  improvementTrend: number[];
  favoriteDrillType: string;
  consistencyScore: number;
}

// LocalStorage utility functions
const saveDrillProgress = (drillType: string, progress: DrillProgress) => {
  try {
    const key = `drill-progress-${drillType}`;
    localStorage.setItem(key, JSON.stringify(progress));
  } catch (error) {
    console.warn('Failed to save drill progress:', error);
  }
};

const loadDrillProgress = (drillType: string): DrillProgress | null => {
  try {
    const key = `drill-progress-${drillType}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const progress = JSON.parse(saved);
      // Check if progress is not too old (24 hours)
      if (Date.now() - progress.lastSaved < 24 * 60 * 60 * 1000) {
        return progress;
      } else {
        // Remove old progress
        localStorage.removeItem(key);
      }
    }
  } catch (error) {
    console.warn('Failed to load drill progress:', error);
  }
  return null;
};

const clearDrillProgress = (drillType: string) => {
  try {
    const key = `drill-progress-${drillType}`;
    localStorage.removeItem(key);
  } catch (error) {
    console.warn('Failed to clear drill progress:', error);
  }
};

const saveDrillStats = (drillType: string, result: DrillResult) => {
  try {
    const key = `drill-stats-${drillType}`;
    const existing = localStorage.getItem(key);
    const stats = existing ? JSON.parse(existing) : {
      totalAttempts: 0,
      bestScore: 0,
      bestTime: Infinity,
      totalTime: 0,
      totalCorrect: 0,
      totalQuestions: 0,
      lastCompleted: null
    };

    stats.totalAttempts += 1;
    stats.bestScore = Math.max(stats.bestScore, result.score);
    stats.bestTime = Math.min(stats.bestTime, result.timeTaken);
    stats.totalTime += result.timeTaken;
    stats.totalCorrect += result.answers.filter(a => a.correct).length;
    stats.totalQuestions += result.answers.length;
    stats.lastCompleted = Date.now();

    localStorage.setItem(key, JSON.stringify(stats));
  } catch (error) {
    console.warn('Failed to save drill stats:', error);
  }
};

const loadDrillStats = (drillType: string) => {
  try {
    const key = `drill-stats-${drillType}`;
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.warn('Failed to load drill stats:', error);
    return null;
  }
};

const drillData: Record<string, {
  title: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  questions: DrillQuestion[];
}> = {
  earthquake: {
    title: 'Earthquake Safety Drill',
    icon: <Home className="text-6xl" />,
    description: 'Learn and practice the Drop, Cover, and Hold technique',
    color: 'from-blue-500 to-cyan-500',
    questions: [
      {
        id: 'eq1',
        scenario: 'You are in your classroom when you feel the ground shaking. The earthquake has just started.',
        scenarioIcon: Building2,
        question: 'What should be your FIRST action?',
        options: [
          'Run towards the door immediately',
          'Drop to your hands and knees',
          'Stand still and wait for instructions',
          'Hide under your desk without dropping'
        ],
        correctAnswer: 1,
        explanation: 'DROP to your hands and knees immediately. This prevents you from being knocked over and gives you better control.',
        timeLimit: 15
      },
      {
        id: 'eq2',
        scenario: 'You have dropped to your hands and knees. The shaking continues and objects are falling around you.',
        scenarioIcon: Shield,
        question: 'What should you do next?',
        options: [
          'Cover your head and neck with your hands',
          'Take cover under a sturdy desk or table',
          'Move to an open doorway',
          'Stay in the drop position without cover'
        ],
        correctAnswer: 1,
        explanation: 'Take COVER under a sturdy desk or table if available. If not, cover your head and neck with your arms.',
        timeLimit: 12
      },
      {
        id: 'eq3',
        scenario: 'You are now under a desk, but it starts to move due to the earthquake shaking.',
        scenarioIcon: Move,
        question: 'How should you respond?',
        options: [
          'Let go and find a different hiding spot',
          'Hold on to the desk and move with it',
          'Stay still and don\'t touch the desk',
          'Get out from under the desk'
        ],
        correctAnswer: 1,
        explanation: 'HOLD ON to your shelter and move with it. Stay in your protected position until the shaking stops.',
        timeLimit: 10
      },
      {
        id: 'eq4',
        scenario: 'The earthquake has stopped. You are safe under the desk with no injuries.',
        scenarioIcon: Eye,
        question: 'What should you do now?',
        options: [
          'Immediately run outside',
          'Check for injuries and hazards before moving',
          'Call your parents first',
          'Take a photo to share on social media'
        ],
        correctAnswer: 1,
        explanation: 'Check yourself and others for injuries. Look for hazards like broken glass or unstable objects before moving.',
        timeLimit: 15
      }
    ]
  },
  fire: {
    title: 'Fire Evacuation Drill',
    icon: <Flame className="text-6xl" />,
    description: 'Practice safe fire evacuation procedures',
    color: 'from-red-500 to-orange-500',
    questions: [
      {
        id: 'fire1',
        scenario: 'You smell smoke in your building and hear the fire alarm ringing.',
        scenarioIcon: Flame,
        question: 'What is your first priority?',
        options: [
          'Gather your belongings',
          'Alert others and prepare to evacuate',
          'Call the fire department',
          'Open windows for ventilation'
        ],
        correctAnswer: 1,
        explanation: 'Alert others immediately and prepare to evacuate. Time is critical in fire emergencies.',
        timeLimit: 12
      },
      {
        id: 'fire2',
        scenario: 'You need to exit through a door, but you\'re not sure if there\'s fire on the other side.',
        scenarioIcon: Thermometer,
        question: 'How should you check if it\'s safe to open the door?',
        options: [
          'Open it quickly and look',
          'Feel the door handle and door for heat',
          'Listen for sounds of fire',
          'Peek through the keyhole'
        ],
        correctAnswer: 1,
        explanation: 'Feel the door handle and door surface. If hot, don\'t open - find an alternate route.',
        timeLimit: 10
      },
      {
        id: 'fire3',
        scenario: 'You encounter smoke while evacuating through a hallway.',
        scenarioIcon: CloudRain,
        question: 'How should you move through the smoke?',
        options: [
          'Stand tall and move quickly',
          'Crawl low under the smoke',
          'Cover your face and run',
          'Turn back and find another route'
        ],
        correctAnswer: 1,
        explanation: 'Crawl low under the smoke. Heat and toxic gases rise, so cleaner air is near the floor.',
        timeLimit: 12
      },
      {
        id: 'fire4',
        scenario: 'You have safely evacuated the building and are outside.',
        scenarioIcon: Users,
        question: 'What should you do next?',
        options: [
          'Go back to get your belongings',
          'Move to the designated meeting point',
          'Leave the area immediately',
          'Help fight the fire'
        ],
        correctAnswer: 1,
        explanation: 'Move to your designated meeting point and wait for instructions. Never re-enter a burning building.',
        timeLimit: 10
      }
    ]
  },
  flood: {
    title: 'Flood Safety Drill',
    icon: <Waves className="text-6xl" />,
    description: 'Learn flood response and water safety',
    color: 'from-cyan-500 to-blue-500',
    questions: [
      {
        id: 'flood1',
        scenario: 'Heavy rain has been falling for hours and water is rising in your area.',
        scenarioIcon: Waves,
        question: 'What should be your priority?',
        options: [
          'Wait to see if it gets worse',
          'Move to higher ground immediately',
          'Drive to a safer location',
          'Start moving belongings upstairs'
        ],
        correctAnswer: 1,
        explanation: 'Move to higher ground immediately. Don\'t wait for the situation to worsen.',
        timeLimit: 12
      },
      {
        id: 'flood2',
        scenario: 'You see water flowing across a road you need to cross.',
        scenarioIcon: Droplets,
        question: 'How should you determine if it\'s safe to cross?',
        options: [
          'If you can see the road surface, it\'s safe',
          'Turn around - don\'t attempt to cross',
          'Test with a stick first',
          'Follow other cars crossing'
        ],
        correctAnswer: 1,
        explanation: 'Turn around, don\'t drown. Just 6 inches of moving water can knock you down.',
        timeLimit: 10
      },
      {
        id: 'flood3',
        scenario: 'You are trapped in a building with rising water levels.',
        scenarioIcon: CloudRain,
        question: 'Where should you go?',
        options: [
          'Basement for protection',
          'Highest floor available',
          'Stay on the ground floor',
          'Try to swim out'
        ],
        correctAnswer: 1,
        explanation: 'Go to the highest floor available. Avoid basements and areas where water can trap you.',
        timeLimit: 8
      },
      {
        id: 'flood4',
        scenario: 'Flood waters have receded and you want to return to your home.',
        scenarioIcon: MapPin,
        question: 'What precaution should you take?',
        options: [
          'Enter immediately to assess damage',
          'Check for structural damage and contamination',
          'Turn on electricity to see what works',
          'Start cleaning up right away'
        ],
        correctAnswer: 1,
        explanation: 'Check for structural damage and contamination before entering. Flood water carries many hazards.',
        timeLimit: 15
      }
    ]
  },
  cyclone: {
    title: 'Cyclone Preparedness Drill',
    icon: <Wind className="text-6xl" />,
    description: 'Practice cyclone safety and shelter procedures',
    color: 'from-purple-500 to-violet-500',
    questions: [
      {
        id: 'cyclone1',
        scenario: 'A cyclone warning has been issued for your area with landfall expected in 12 hours.',
        scenarioIcon: Wind,
        question: 'What should be your immediate action?',
        options: [
          'Wait for more updates',
          'Start preparing emergency supplies and shelter',
          'Plan to evacuate at the last minute',
          'Continue normal activities'
        ],
        correctAnswer: 1,
        explanation: 'Start preparing immediately. 12 hours may seem like a lot, but preparation takes time.',
        timeLimit: 15
      },
      {
        id: 'cyclone2',
        scenario: 'You need to choose a safe room in your house for the cyclone.',
        scenarioIcon: Shield,
        question: 'Which room would be safest?',
        options: [
          'Room with large windows for visibility',
          'Interior room on the lowest floor, away from windows',
          'Upstairs room with a view outside',
          'Garage or basement'
        ],
        correctAnswer: 1,
        explanation: 'Choose an interior room on the lowest floor, away from windows. Avoid basements due to flooding risk.',
        timeLimit: 12
      },
      {
        id: 'cyclone3',
        scenario: 'The cyclone has arrived and winds are very strong. You hear breaking glass.',
        scenarioIcon: Flame,
        question: 'How should you protect yourself?',
        options: [
          'Stay away from windows and exterior walls',
          'Look outside to see what\'s happening',
          'Open windows to equalize pressure',
          'Move to a room with windows'
        ],
        correctAnswer: 0,
        explanation: 'Stay away from windows and exterior walls. Cover yourself with blankets or mattresses for protection.',
        timeLimit: 10
      },
      {
        id: 'cyclone4',
        scenario: 'The wind has suddenly stopped and it\'s very quiet outside.',
        scenarioIcon: Eye,
        question: 'What is likely happening?',
        options: [
          'The cyclone has passed',
          'You are in the eye of the cyclone',
          'It\'s safe to go outside',
          'The emergency is over'
        ],
        correctAnswer: 1,
        explanation: 'You are likely in the eye of the cyclone. Stay inside - the other side of the storm is coming.',
        timeLimit: 12
      }
    ]
  },
  tornado: {
    title: 'Tornado Safety Drill',
    icon: <Wind className="text-6xl" />,
    description: 'Learn tornado detection and shelter procedures',
    color: 'from-gray-500 to-slate-500',
    questions: [
      {
        id: 'tornado1',
        scenario: 'You notice dark, greenish clouds approaching and hear a loud roar like a freight train.',
        scenarioIcon: CloudRain,
        question: 'What does this indicate?',
        options: [
          'Heavy rain is coming',
          'A tornado may be forming',
          'Thunderstorm approaching',
          'Normal weather change'
        ],
        correctAnswer: 1,
        explanation: 'The roar like a freight train and greenish clouds are classic signs of a tornado. Take immediate action.',
        timeLimit: 10
      },
      {
        id: 'tornado2',
        scenario: 'A tornado warning has been issued for your area. You are in a house with a basement.',
        scenarioIcon: Home,
        question: 'Where should you go?',
        options: [
          'Upstairs for a better view',
          'Basement or interior room on lowest floor',
          'Garage to protect your car',
          'Outside to get a better look'
        ],
        correctAnswer: 1,
        explanation: 'Go to the basement or lowest floor interior room. Avoid windows and exterior rooms.',
        timeLimit: 12
      },
      {
        id: 'tornado3',
        scenario: 'You are in a school or office building when a tornado warning is issued.',
        scenarioIcon: Shield,
        question: 'What should you do?',
        options: [
          'Go to the parking lot',
          'Interior hallway or small room away from windows',
          'Stay at your desk',
          'Run outside'
        ],
        correctAnswer: 1,
        explanation: 'Go to an interior hallway or small room. Crouch down and cover your head.',
        timeLimit: 10
      },
      {
        id: 'tornado4',
        scenario: 'The tornado has passed and it\'s safe to come out of shelter.',
        scenarioIcon: Eye,
        question: 'What should you watch for?',
        options: [
          'Take photos immediately',
          'Check for injuries and structural damage',
          'Turn on all electronics',
          'Start cleaning up debris'
        ],
        correctAnswer: 1,
        explanation: 'Check for injuries first, then assess structural damage. Avoid downed power lines.',
        timeLimit: 15
      }
    ]
  },
  tsunami: {
    title: 'Tsunami Evacuation Drill',
    icon: <Waves className="text-6xl" />,
    description: 'Practice tsunami warning response and evacuation',
    color: 'from-blue-600 to-indigo-600',
    questions: [
      {
        id: 'tsunami1',
        scenario: 'You feel a strong earthquake near the coast and then the water recedes unusually far.',
        scenarioIcon: Waves,
        question: 'What should you do?',
        options: [
          'Go to the beach to investigate',
          'Immediately move to higher ground',
          'Wait for official warning',
          'Continue normal activities'
        ],
        correctAnswer: 1,
        explanation: 'Sudden water recession after an earthquake is a tsunami sign. Move to high ground immediately.',
        timeLimit: 10
      },
      {
        id: 'tsunami2',
        scenario: 'A tsunami warning has been issued. You are in a coastal area.',
        scenarioIcon: MapPin,
        question: 'How high should you evacuate to?',
        options: [
          'Just above the beach',
          'At least 100 feet above sea level',
          'To the nearest hill or mountain',
          'Stay in your home'
        ],
        correctAnswer: 1,
        explanation: 'Evacuate to at least 100 feet above sea level or as high as possible. Tsunami waves can be very large.',
        timeLimit: 12
      },
      {
        id: 'tsunami3',
        scenario: 'You are evacuating and see the first tsunami wave approaching.',
        scenarioIcon: Droplets,
        question: 'What should you do?',
        options: [
          'Try to outrun the wave',
          'Run uphill or inland',
          'Stop and take photos',
          'Return to your vehicle'
        ],
        correctAnswer: 1,
        explanation: 'Run uphill or inland. Never try to outrun a tsunami wave - they can travel very fast.',
        timeLimit: 8
      },
      {
        id: 'tsunami4',
        scenario: 'The tsunami has passed and you want to return to your home.',
        scenarioIcon: Home,
        question: 'When is it safe to return?',
        options: [
          'Immediately after the waves stop',
          'Wait for official all-clear from authorities',
          'When the water level drops',
          'After taking photos'
        ],
        correctAnswer: 1,
        explanation: 'Wait for official all-clear. There may be multiple waves, and the area may be unsafe.',
        timeLimit: 15
      }
    ]
  },
  chemical: {
    title: 'Chemical Spill Response Drill',
    icon: <AlertTriangle className="text-6xl" />,
    description: 'Learn chemical hazard recognition and response',
    color: 'from-yellow-500 to-orange-600',
    questions: [
      {
        id: 'chemical1',
        scenario: 'You notice a strong chemical odor and see a spill of unknown liquid in your workplace.',
        scenarioIcon: AlertTriangle,
        question: 'What is your first action?',
        options: [
          'Try to clean it up yourself',
          'Alert others and evacuate the area',
          'Open windows for ventilation',
          'Continue working'
        ],
        correctAnswer: 1,
        explanation: 'Alert others immediately and evacuate. Never attempt to clean up unknown chemical spills.',
        timeLimit: 10
      },
      {
        id: 'chemical2',
        scenario: 'You are evacuating from a chemical spill area.',
        scenarioIcon: Move,
        question: 'Which way should you move?',
        options: [
          'Against the wind to avoid fumes',
          'With the wind to let fumes pass',
          'Upwind away from the spill',
          'Towards emergency responders'
        ],
        correctAnswer: 2,
        explanation: 'Move upwind and uphill if possible. This keeps you away from the spreading chemical cloud.',
        timeLimit: 12
      },
      {
        id: 'chemical3',
        scenario: 'You have been exposed to chemical fumes and are experiencing symptoms.',
        scenarioIcon: Thermometer,
        question: 'What should you do?',
        options: [
          'Try to treat yourself',
          'Remove contaminated clothing and rinse with water',
          'Go to work the next day',
          'Ignore the symptoms'
        ],
        correctAnswer: 1,
        explanation: 'Remove contaminated clothing and rinse affected areas with water for 15-20 minutes.',
        timeLimit: 10
      },
      {
        id: 'chemical4',
        scenario: 'The chemical incident has been contained and you can return to the area.',
        scenarioIcon: Shield,
        question: 'What precaution should you take?',
        options: [
          'Enter immediately',
          'Wait for professional cleanup and air quality testing',
          'Clean up remaining residue',
          'Resume normal activities'
        ],
        correctAnswer: 1,
        explanation: 'Wait for professional assessment. Chemical residues can be hazardous even after visible cleanup.',
        timeLimit: 15
      }
    ]
  },
  lockdown: {
    title: 'Active Shooter Lockdown Drill',
    icon: <Shield className="text-6xl" />,
    description: 'Practice lockdown procedures for active shooter situations',
    color: 'from-red-600 to-red-800',
    questions: [
      {
        id: 'lockdown1',
        scenario: 'You hear gunshots and screaming in your school/office building.',
        scenarioIcon: AlertTriangle,
        question: 'What should you do first?',
        options: [
          'Run outside to safety',
          'Lock the door, turn off lights, and hide',
          'Call 911 if safe to do so',
          'Try to find the shooter'
        ],
        correctAnswer: 1,
        explanation: 'Lock doors, turn off lights, and hide. Silence phones and stay quiet.',
        timeLimit: 8
      },
      {
        id: 'lockdown2',
        scenario: 'You are in lockdown and hear someone trying to enter your room.',
        scenarioIcon: Ear,
        question: 'How should you respond?',
        options: [
          'Open the door to see who it is',
          'Stay silent and hidden',
          'Yell for help',
          'Try to fight back'
        ],
        correctAnswer: 1,
        explanation: 'Stay silent and hidden. Do not open the door. Police will identify themselves.',
        timeLimit: 10
      },
      {
        id: 'lockdown3',
        scenario: 'The active shooter situation has been resolved and police are clearing rooms.',
        scenarioIcon: Users,
        question: 'What should you do?',
        options: [
          'Exit the building immediately',
          'Follow police instructions exactly',
          'Take photos of the scene',
          'Return to your belongings'
        ],
        correctAnswer: 1,
        explanation: 'Follow police instructions. Keep hands visible and do exactly as told.',
        timeLimit: 12
      },
      {
        id: 'lockdown4',
        scenario: 'You have safely evacuated the building after a lockdown.',
        scenarioIcon: Heart,
        question: 'What should be your priority?',
        options: [
          'Share the story on social media',
          'Seek medical attention if needed',
          'Return to work/school immediately',
          'Collect your belongings'
        ],
        correctAnswer: 1,
        explanation: 'Seek medical or psychological support if needed. These events can be traumatic.',
        timeLimit: 15
      }
    ]
  }
};

export function VirtualDrill({ drillType, onComplete, onBack }: VirtualDrillProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [showResults, setShowResults] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [drillResult, setDrillResult] = useState(null);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [achievements, setAchievements] = useState([]);
  const [savedProgress, setSavedProgress] = useState<DrillProgress | null>(null);
  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const [drillStats, setDrillStats] = useState(null);

  const drill = drillData[drillType];
  const currentQuestion = drill?.questions[currentQuestionIndex];

  useEffect(() => {
    if (currentQuestion && isActive) {
      setTimeLeft(currentQuestion.timeLimit);
      setQuestionStartTime(Date.now());
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  }, [currentQuestionIndex, currentQuestion, isActive]);

  // Add smooth animations on question change
  useEffect(() => {
    const questionCard = document.getElementById('question-card');
    if (questionCard) {
      questionCard.classList.remove('animate-slide-in', 'animate-fade-in');
      void questionCard.offsetWidth; // trigger reflow
      questionCard.classList.add('animate-slide-in');
    }
  }, [currentQuestionIndex]);

  // Check for saved progress on component mount
  useEffect(() => {
    const saved = loadDrillProgress(drillType);
    const stats = loadDrillStats(drillType);

    if (saved) {
      setSavedProgress(saved);
      setShowResumeDialog(true);
    }

    if (stats) {
      setDrillStats(stats);
    }
  }, [drillType]);

  // Auto-save progress
  useEffect(() => {
    if (isActive && currentQuestionIndex > 0) {
      const progress: DrillProgress = {
        drillType,
        currentQuestionIndex,
        selectedAnswer,
        showExplanation,
        answers,
        timeLeft,
        totalTimeSpent,
        points,
        streak,
        maxStreak,
        achievements,
        lastSaved: Date.now()
      };

      saveDrillProgress(drillType, progress);
    }
  }, [currentQuestionIndex, selectedAnswer, showExplanation, answers, timeLeft, totalTimeSpent, points, streak, maxStreak, achievements, isActive, drillType]);

  // Add interactive visual feedback for answers
  useEffect(() => {
    const feedbackElement = document.getElementById('answer-feedback');
    if (feedbackElement) {
      feedbackElement.classList.remove('animate-bounce-correct', 'animate-shake-incorrect');
      void feedbackElement.offsetWidth; // trigger reflow
      if (selectedAnswer !== null && showExplanation) {
        if (selectedAnswer === currentQuestion.correctAnswer) {
          feedbackElement.classList.add('animate-bounce-correct');
        } else {
          feedbackElement.classList.add('animate-shake-incorrect');
        }
      }
    }
  }, [selectedAnswer, showExplanation, currentQuestion]);



  useEffect(() => {
    let interval;
    if (isActive && timeLeft > 0 && !showExplanation) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && !showExplanation && selectedAnswer === null) {
      // Time's up, auto-select wrong answer
      handleAnswerSelect(-1);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, showExplanation, selectedAnswer]);

  const startDrill = () => {
    setIsActive(true);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setTotalTimeSpent(0);
    setShowResults(false);
  };

  const handleAnswerSelect = (answerIndex) => {
    // Allow changing answers before showing explanation
    if (showExplanation) return;

    const timeSpent = Math.max(0, Math.round((Date.now() - questionStartTime) / 1000));
    const isCorrect = answerIndex === currentQuestion.correctAnswer;

    setSelectedAnswer(answerIndex);
    setShowExplanation(true);
    setIsActive(false);

    // Calculate points
    let questionPoints = 0;
    if (isCorrect) {
      questionPoints = 10; // Base points for correct answer
      // Speed bonus: more points for faster answers
      const timeBonus = Math.max(0, currentQuestion.timeLimit - timeSpent);
      questionPoints += timeBonus;

      // Update streak and calculate streak bonus
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(current => Math.max(current, newStreak));

      // Streak bonus for consecutive correct answers
      if (newStreak >= 2) {
        questionPoints += (newStreak - 1) * 2; // Bonus starts from 2nd consecutive answer
      }
    } else {
      setStreak(0);
    }

    setPoints(prev => prev + questionPoints);

    const newAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer: answerIndex,
      correct: isCorrect,
      timeSpent,
      points: questionPoints
    };

    setAnswers(prev => [...prev, newAnswer]);
    setTotalTimeSpent(prev => prev + timeSpent);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < drill.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsActive(true);
    } else {
      finishDrill();
    }
  };

  const finishDrill = async () => {
    const correctAnswers = answers.filter(a => a.correct).length;
    const score = Math.round((correctAnswers / drill.questions.length) * 100);

    const result = {
      drillType,
      score,
      timeTaken: totalTimeSpent,
      answers
    };

    setDrillResult(result);

    // Submit drill result to backend
    try {
      const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
      const accessToken = session.access_token;

      await fetch('http://localhost:3002/drill/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(result)
      });
    } catch (error) {
      console.error('Failed to submit drill result:', error);
    }

    setShowResults(true);

    if (score >= 80) {
      setShowConfetti(true);
    }
  };

  const resetDrill = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setAnswers([]);
    setTimeLeft(0);
    setIsActive(false);
    setTotalTimeSpent(0);
    setShowResults(false);
    setPoints(0);
    setStreak(0);
    setMaxStreak(0);
    setAchievements([]);
    clearDrillProgress(drillType);
  };

  const resumeDrill = () => {
    if (savedProgress) {
      setCurrentQuestionIndex(savedProgress.currentQuestionIndex);
      setSelectedAnswer(savedProgress.selectedAnswer);
      setShowExplanation(savedProgress.showExplanation);
      setAnswers(savedProgress.answers);
      setTimeLeft(savedProgress.timeLeft);
      setTotalTimeSpent(savedProgress.totalTimeSpent);
      setPoints(savedProgress.points);
      setStreak(savedProgress.streak);
      setMaxStreak(savedProgress.maxStreak);
      setAchievements(savedProgress.achievements);
      setIsActive(true);
      setShowResumeDialog(false);
    }
  };

  const startFreshDrill = () => {
    clearDrillProgress(drillType);
    setSavedProgress(null);
    setShowResumeDialog(false);
    startDrill();
  };

  if (!drill) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-destructive" />
          <h2 className="text-xl font-semibold mb-2">Drill Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested drill type is not available.</p>
          <Button onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  if (showResults) {
    const correctAnswers = answers.filter(a => a.correct).length;
    const score = Math.round((correctAnswers / drill.questions.length) * 100);
    const avgTimePerQuestion = Math.round(totalTimeSpent / drill.questions.length);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <ConfettiEffect trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

        <div className="max-w-2xl mx-auto">
          <Card className="p-8 text-center">
            <div className={`w-20 h-20 bg-gradient-to-br ${drill.color} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <span className="text-4xl">{drill.icon}</span>
            </div>

            <h2 className="text-3xl font-bold mb-2">Drill Complete!</h2>
            <p className="text-muted-foreground mb-8">{drill.title}</p>

            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className={`text-3xl font-bold ${score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {score}%
                </div>
                <div className="text-sm text-muted-foreground">Score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {correctAnswers}/{drill.questions.length}
                </div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">
                  {points}
                </div>
                <div className="text-sm text-muted-foreground">Points</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {avgTimePerQuestion}s
                </div>
                <div className="text-sm text-muted-foreground">Avg Time</div>
              </div>
            </div>

            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-orange-500" />
                  <span className="text-lg font-semibold">Max Streak: {maxStreak}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="text-lg font-semibold">Best Score: {score}%</span>
                </div>
              </div>
            </div>

            <div className="text-left mb-8">
              <h3 className="font-semibold mb-4">Question Review:</h3>
              <div className="space-y-3">
                {answers.map((answer, index) => (
                  <div key={answer.questionId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm">Question {index + 1}</span>
                    <div className="flex items-center gap-3">
                      {answer.correct ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{answer.timeSpent}s</span>
                        {answer.points !== undefined && (
                          <span className="text-sm font-semibold text-yellow-600">+{answer.points} pts</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" onClick={resetDrill} className="flex-1">
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button onClick={() => onComplete(drillResult)} className="flex-1">
                <Award className="w-4 h-4 mr-2" />
                Complete
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          {/* Resume progress dialog */}
          <AlertDialog open={showResumeDialog} onOpenChange={setShowResumeDialog}>
            <AlertDialogTrigger asChild>
              <Button variant="secondary" className="ml-4">
                Resume Previous Drill
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Resume Saved Drill Progress?</AlertDialogTitle>
                <AlertDialogDescription>
                  We found saved progress for this drill from your last session. Would you like to resume where you left off or start fresh?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={startFreshDrill}>Start Fresh</AlertDialogCancel>
                <AlertDialogAction onClick={resumeDrill}>Resume</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold">{drill.title}</h1>
          <p className="text-muted-foreground">{drill.description}</p>
        </div>

        <div className="text-right space-y-2">
          <div>
            <div className="text-sm text-muted-foreground">Question</div>
            <div className="text-xl font-bold">
              {currentQuestionIndex + 1} / {drill.questions.length}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">{points}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-orange-500" />
              <span className="font-semibold">{streak}</span>
            </div>
          </div>
        </div>

        {!isActive && currentQuestionIndex === 0 && answers.length === 0 ? (
          /* Start Screen */
          <Card className="p-8 text-center">
            <div className={`w-24 h-24 bg-gradient-to-br ${drill.color} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <span className="text-5xl">{drill.icon}</span>
            </div>

            <h2 className="text-3xl font-bold mb-4">{drill.title}</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {drill.description}
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="font-semibold">Interactive Scenarios</div>
                <div className="text-sm text-muted-foreground">Real-world situations</div>
              </div>
              <div className="text-center">
                <Timer className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="font-semibold">Timed Questions</div>
                <div className="text-sm text-muted-foreground">Test your quick thinking</div>
              </div>
              <div className="text-center">
                <Zap className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="font-semibold">Instant Feedback</div>
                <div className="text-sm text-muted-foreground">Learn as you practice</div>
              </div>
            </div>

            <Button size="lg" onClick={startDrill} className="px-8">
              <Play className="w-5 h-5 mr-2" />
              Start Drill
            </Button>
          </Card>
        ) : (
          /* Question Screen */
          <div className="space-y-6">
            {/* Progress Bar */}
            <Card className="p-6 bg-gradient-to-r from-white to-green-50 dark:from-slate-800 dark:to-green-900/20 border-green-200/50 dark:border-green-800/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span className="text-sm font-medium text-green-800 dark:text-green-200">Progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-green-700 dark:text-green-300">
                    {Math.round((currentQuestionIndex / drill.questions.length) * 100)}%
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>{currentQuestionIndex + 1}</span>
                    <span>/</span>
                    <span>{drill.questions.length}</span>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden shadow-inner">
                  <div
                    className="h-3 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 rounded-full transition-all duration-1000 shadow-lg"
                    style={{ width: `${(currentQuestionIndex / drill.questions.length) * 100}%` }}
                  ></div>
                </div>

                {/* Achievement milestone markers */}
                <div className="flex justify-between mt-2">
                  {drill.questions.length > 1 && (
                    <>
                      <div className={`w-2 h-2 rounded-full transition-all duration-500 ${
                        currentQuestionIndex >= 0 ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-gray-300 dark:bg-gray-600'
                      }`}></div>
                      {drill.questions.length > 2 && (
                        <div className={`w-2 h-2 rounded-full transition-all duration-500 ${
                          currentQuestionIndex >= Math.floor(drill.questions.length / 2) ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-gray-300 dark:bg-gray-600'
                        }`}></div>
                      )}
                      <div className={`w-2 h-2 rounded-full transition-all duration-500 ${
                        currentQuestionIndex >= drill.questions.length - 1 ? 'bg-green-500 shadow-lg shadow-green-500/50 animate-pulse' : 'bg-gray-300 dark:bg-gray-600'
                      }`}></div>
                    </>
                  )}
                </div>
              </div>

              {/* Streak and points display */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-green-200/50 dark:border-green-800/50">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Zap className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 animate-pulse' : 'text-gray-400'}`} />
                    <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                      Streak: {streak}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                      {points} pts
                    </span>
                  </div>
                </div>

                {streak >= 2 && (
                  <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 animate-bounce">
                    <Flame className="w-4 h-4" />
                    <span className="text-xs font-bold">ON FIRE!</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Timer */}
            <Card className="p-6 bg-gradient-to-r from-white to-blue-50 dark:from-slate-800 dark:to-blue-900/20 border-blue-200/50 dark:border-blue-800/50">
              <div className="flex items-center justify-center gap-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                  timeLeft <= 5
                    ? 'bg-gradient-to-br from-red-500 to-pink-500 animate-pulse shadow-red-500/50'
                    : timeLeft <= 10
                    ? 'bg-gradient-to-br from-yellow-500 to-orange-500 shadow-yellow-500/30'
                    : 'bg-gradient-to-br from-blue-500 to-cyan-500 shadow-blue-500/30'
                }`}>
                  <Timer className="w-6 h-6 text-white" />
                </div>
                <div className="text-center">
                  <div className={`text-3xl font-bold transition-all duration-300 ${
                    timeLeft <= 5
                      ? 'text-red-600 dark:text-red-400 animate-pulse'
                      : timeLeft <= 10
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-blue-600 dark:text-blue-400'
                  }`}>
                    {timeLeft}s
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {timeLeft <= 5 ? 'Hurry!' : timeLeft <= 10 ? 'Time running out' : 'Time remaining'}
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-green-500/30'
                    : 'bg-gradient-to-br from-gray-500 to-slate-500 shadow-gray-500/30'
                }`}>
                  {isActive ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white" />
                  )}
                </div>
              </div>

              {/* Progress ring for timer */}
              <div className="mt-4 relative">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      timeLeft <= 5
                        ? 'bg-gradient-to-r from-red-500 to-pink-500'
                        : timeLeft <= 10
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                    }`}
                    style={{ width: `${(timeLeft / (currentQuestion?.timeLimit || 15)) * 100}%` }}
                  ></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-xs text-muted-foreground font-medium">
                    {Math.round((timeLeft / (currentQuestion?.timeLimit || 15)) * 100)}%
                  </div>
                </div>
              </div>
            </Card>

            {/* Question */}
            <Card id="question-card" className="p-8 animate-slide-in">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <Badge variant="outline" className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Scenario {currentQuestionIndex + 1}
                  </Badge>
                  {currentQuestion?.scenarioIcon && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-full">
                      <currentQuestion.scenarioIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Visual Context</span>
                    </div>
                  )}
                </div>
                <div className="p-6 bg-gradient-to-r from-blue-50 via-white to-cyan-50 dark:from-blue-900/20 dark:via-slate-800 dark:to-cyan-900/20 rounded-xl mb-6 border border-blue-200/50 dark:border-blue-800/50 shadow-sm">
                  <div className="flex items-start gap-4">
                    {currentQuestion?.scenarioIcon && (
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg">
                        <currentQuestion.scenarioIcon className="w-6 h-6 text-white" />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-blue-800 dark:text-blue-200 font-medium leading-relaxed">
                        {currentQuestion?.scenario}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 p-4 rounded-lg mb-6">
                  <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    {currentQuestion?.question}
                  </h3>
                </div>
              </div>

              <div className="grid gap-3 mb-6">
                {currentQuestion?.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrect = index === currentQuestion.correctAnswer;
                  const isIncorrectSelection = isSelected && !isCorrect && showExplanation;

                  return (
                    <Button
                      key={index}
                      variant={
                        isSelected
                          ? showExplanation
                            ? isCorrect
                              ? 'default'
                              : 'destructive'
                            : 'default'
                          : 'outline'
                      }
                      className={`p-4 h-auto text-left justify-start transition-all duration-300 hover:scale-[1.02] hover:shadow-md group ${
                        showExplanation && isCorrect
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 border-green-500 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-200 shadow-lg shadow-green-500/25'
                          : isIncorrectSelection
                          ? 'bg-gradient-to-r from-red-100 to-pink-100 border-red-500 text-red-800 dark:from-red-900/30 dark:to-pink-900/30 dark:text-red-200 shadow-lg shadow-red-500/25'
                          : isSelected && !showExplanation
                          ? 'bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-500 text-blue-800 dark:from-blue-900/30 dark:to-cyan-900/30 dark:text-blue-200 shadow-lg shadow-blue-500/25'
                          : 'hover:bg-gradient-to-r hover:from-slate-50 hover:to-gray-50 dark:hover:from-slate-800 dark:hover:to-gray-800'
                      }`}
                      onClick={() => handleAnswerSelect(index)}
                      disabled={selectedAnswer !== null}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                          isSelected
                            ? showExplanation
                              ? isCorrect
                                ? 'bg-green-500 border-green-500 text-white shadow-lg'
                                : 'bg-red-500 border-red-500 text-white shadow-lg'
                              : 'bg-blue-500 border-blue-500 text-white shadow-lg'
                            : 'group-hover:border-blue-400 group-hover:shadow-md'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="flex-1">{option}</span>
                        <div className="flex items-center gap-2">
                          {showExplanation && isCorrect && (
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <CheckCircle className="w-5 h-5 animate-bounce" />
                              <span className="text-sm font-medium">Correct!</span>
                            </div>
                          )}
                          {isIncorrectSelection && (
                            <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                              <XCircle className="w-5 h-5 animate-pulse" />
                              <span className="text-sm font-medium">Incorrect</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </div>

              {showExplanation && (
                <div id="answer-feedback" className="p-6 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 rounded-xl mb-6 border border-blue-200/50 dark:border-blue-800/50 shadow-lg animate-fade-in">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-md">
                      <Lightbulb className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-2 text-blue-800 dark:text-blue-200 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
                        Explanation & Learning
                      </h4>
                      <p className="text-blue-700 dark:text-blue-300 leading-relaxed">{currentQuestion?.explanation}</p>
                    </div>
                  </div>

                  {/* Points earned display */}
                  {selectedAnswer !== null && (
                    <div className="mt-4 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg border border-blue-200/30 dark:border-blue-800/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                            {selectedAnswer === currentQuestion.correctAnswer ? 'Points Earned:' : 'Better luck next time!'}
                          </span>
                        </div>
                        {selectedAnswer === currentQuestion.correctAnswer && (
                          <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                            <span className="font-bold">+{points - (answers[answers.length - 1]?.points || 0) || 10}</span>
                            <span className="text-sm">pts</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                )}

              {showExplanation && (
                <div className="flex justify-end">
                  <Button onClick={nextQuestion}>
                    {currentQuestionIndex < drill.questions.length - 1 ? 'Next Question' : 'Finish Drill'}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
