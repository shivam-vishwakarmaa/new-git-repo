import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { t, Language } from './translations';
import { User } from '../App';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Target,
  Trophy,
  AlertTriangle,
  MapPin,
  Users,
  Shield
} from 'lucide-react';

interface DrillSimulationProps {
  user: User | null;
  language: Language;
  onComplete: () => void;
  onBack: () => void;
}

interface Question {
  id: number;
  type: 'earthquake' | 'fire' | 'flood';
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  timeLimit: number;
}

const drillQuestions: Question[] = [
  {
    id: 1,
    type: 'earthquake',
    question: 'During an earthquake, what should you do first?',
    options: [
      'Run outside immediately',
      'Drop, Cover, and Hold On',
      'Stand in a doorway',
      'Call for help'
    ],
    correct: 1,
    explanation: 'Drop to hands and knees, take cover under a sturdy desk or table, and hold on until shaking stops.',
    timeLimit: 30
  },
  {
    id: 2,
    type: 'fire',
    question: 'If you see smoke coming from under a door, you should:',
    options: [
      'Open the door to check',
      'Touch the door handle first',
      'Find another exit route',
      'Hide in the room'
    ],
    correct: 2,
    explanation: 'Never open a door with smoke coming from under it. Find an alternative exit route immediately.',
    timeLimit: 25
  },
  {
    id: 3,
    type: 'earthquake',
    question: 'The safest place during an earthquake indoors is:',
    options: [
      'Under a heavy table',
      'In a doorway',
      'Next to a window',
      'On the stairs'
    ],
    correct: 0,
    explanation: 'A sturdy table or desk provides the best protection from falling objects during an earthquake.',
    timeLimit: 30
  },
  {
    id: 4,
    type: 'fire',
    question: 'When evacuating during a fire, you should:',
    options: [
      'Take the elevator',
      'Crawl low under smoke',
      'Gather your belongings first',
      'Open all doors'
    ],
    correct: 1,
    explanation: 'Crawl low under smoke to avoid inhaling toxic gases. Smoke rises, so cleaner air is near the floor.',
    timeLimit: 25
  },
  {
    id: 5,
    type: 'flood',
    question: 'If caught in a flood while driving, you should:',
    options: [
      'Drive through slowly',
      'Turn around and find higher ground',
      'Speed up to get through quickly',
      'Stay in the car and wait'
    ],
    correct: 1,
    explanation: 'Turn around, don\'t drown! As little as 6 inches of moving water can knock you down.',
    timeLimit: 30
  }
];

type DrillPhase = 'instructions' | 'questions' | 'results';

export function DrillSimulation({ user, language, onComplete, onBack }: DrillSimulationProps) {
  const [phase, setPhase] = useState<DrillPhase>('instructions');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Timer effect
  useEffect(() => {
    if (phase === 'questions' && !showFeedback && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showFeedback) {
      handleAnswer(-1); // Time up, no answer
    }
  }, [timeLeft, phase, showFeedback]);

  const handleStartDrill = () => {
    setPhase('questions');
    setTimeLeft(drillQuestions[0].timeLimit);
  };

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setAnswers([...answers, answerIndex]);
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (currentQuestion < drillQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setTimeLeft(drillQuestions[currentQuestion + 1].timeLimit);
      setShowFeedback(false);
      setSelectedAnswer(null);
    } else {
      setPhase('results');
    }
  };

  const calculateScore = () => {
    const correct = answers.filter((answer, index) => answer === drillQuestions[index].correct).length;
    return Math.round((correct / drillQuestions.length) * 100);
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return { message: t('excellent', language), color: 'text-green-600', icon: Trophy };
    if (score >= 70) return { message: t('good', language), color: 'text-blue-600', icon: CheckCircle };
    return { message: t('needsImprovement', language), color: 'text-orange-600', icon: AlertTriangle };
  };

  if (phase === 'instructions') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Button onClick={onBack} variant="ghost" className="flex items-center space-x-2">
              <ArrowLeft className="w-4 h-4" />
              <span>{t('back', language)}</span>
            </Button>
            <h1 className="text-2xl text-blue-600">{t('drillSimulation', language)}</h1>
            <div></div>
          </div>

          <Card className="mb-8">
            <CardContent className="p-8 text-center">
              <div className="bg-blue-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <Target className="w-12 h-12 text-blue-600" />
              </div>
              
              <h2 className="text-2xl mb-4">Emergency Drill Simulation</h2>
              <p className="text-gray-600 mb-8">
                Test your disaster preparedness knowledge with this interactive drill. 
                You'll face 5 scenarios and have limited time to respond to each.
              </p>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 rounded-lg p-4">
                  <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="text-sm mb-1">5 Questions</h3>
                  <p className="text-xs text-gray-600">Mixed scenarios</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-sm mb-1">Timed Challenge</h3>
                  <p className="text-xs text-gray-600">25-30 seconds each</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <Trophy className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <h3 className="text-sm mb-1">Instant Feedback</h3>
                  <p className="text-xs text-gray-600">Learn as you go</p>
                </div>
              </div>

              <Button onClick={handleStartDrill} size="lg" className="bg-blue-600 hover:bg-blue-700">
                Start Drill Simulation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === 'questions') {
    const question = drillQuestions[currentQuestion];
    const isCorrect = selectedAnswer === question.correct;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button onClick={onBack} variant="ghost" className="flex items-center space-x-2">
              <ArrowLeft className="w-4 h-4" />
              <span>{t('back', language)}</span>
            </Button>
            <div className="flex items-center space-x-4">
              <Badge variant="outline">{t('question', language)} {currentQuestion + 1}/5</Badge>
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="w-4 h-4 text-orange-600" />
                <span className={timeLeft <= 10 ? 'text-red-600 font-bold' : 'text-gray-600'}>
                  {timeLeft}s
                </span>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-6">
            <Progress value={((currentQuestion + 1) / drillQuestions.length) * 100} className="h-2" />
          </div>

          {/* Question Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className={`rounded-full p-2 ${
                  question.type === 'earthquake' ? 'bg-blue-100 text-blue-600' :
                  question.type === 'fire' ? 'bg-red-100 text-red-600' :
                  'bg-cyan-100 text-cyan-600'
                }`}>
                  {question.type === 'earthquake' && <Shield className="w-5 h-5" />}
                  {question.type === 'fire' && <AlertTriangle className="w-5 h-5" />}
                  {question.type === 'flood' && <MapPin className="w-5 h-5" />}
                </div>
                <CardTitle className="text-lg">{question.question}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!showFeedback ? (
                <div className="grid gap-3">
                  {question.options.map((option, index) => (
                    <Button
                      key={index}
                      onClick={() => handleAnswer(index)}
                      variant="outline"
                      className="justify-start h-auto p-4 text-left hover:bg-blue-50"
                      disabled={showFeedback}
                    >
                      <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-sm flex items-center justify-center mr-3 flex-shrink-0">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {option}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3">
                    {question.options.map((option, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border-2 flex items-center ${
                          index === question.correct
                            ? 'bg-green-50 border-green-200'
                            : index === selectedAnswer && selectedAnswer !== question.correct
                            ? 'bg-red-50 border-red-200'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full text-sm flex items-center justify-center mr-3 flex-shrink-0 ${
                          index === question.correct
                            ? 'bg-green-100 text-green-600'
                            : index === selectedAnswer && selectedAnswer !== question.correct
                            ? 'bg-red-100 text-red-600'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {index === question.correct ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : index === selectedAnswer && selectedAnswer !== question.correct ? (
                            <XCircle className="w-4 h-4" />
                          ) : (
                            String.fromCharCode(65 + index)
                          )}
                        </span>
                        {option}
                      </div>
                    ))}
                  </div>

                  <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50' : 'bg-orange-50'}`}>
                    <div className="flex items-start space-x-3">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                      )}
                      <div>
                        <h4 className={`text-sm mb-1 ${isCorrect ? 'text-green-700' : 'text-orange-700'}`}>
                          {isCorrect ? 'Correct!' : 'Incorrect'}
                        </h4>
                        <p className="text-sm text-gray-700">{question.explanation}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                      {currentQuestion < drillQuestions.length - 1 ? t('next', language) : 'View Results'}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Results phase
  const score = calculateScore();
  const scoreInfo = getScoreMessage(score);
  const correctAnswers = answers.filter((answer, index) => answer === drillQuestions[index].correct).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8">
          <CardContent className="p-8 text-center">
            <div className={`rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center ${
              score >= 90 ? 'bg-green-100' :
              score >= 70 ? 'bg-blue-100' : 'bg-orange-100'
            }`}>
              <scoreInfo.icon className={`w-12 h-12 ${scoreInfo.color}`} />
            </div>
            
            <h2 className="text-3xl mb-2">{scoreInfo.message}</h2>
            <p className="text-gray-600 mb-8">
              You scored {score}% on the emergency preparedness drill
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-6">
                <div className="text-3xl text-blue-600 mb-2">{score}%</div>
                <div className="text-sm text-gray-600">Overall Score</div>
              </div>
              <div className="bg-green-50 rounded-lg p-6">
                <div className="text-3xl text-green-600 mb-2">{correctAnswers}/5</div>
                <div className="text-sm text-gray-600">Correct Answers</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-6">
                <div className="text-3xl text-yellow-600 mb-2">
                  {score >= 90 ? '+50' : score >= 70 ? '+30' : '+10'}
                </div>
                <div className="text-sm text-gray-600">Points Earned</div>
              </div>
            </div>

            <div className="flex justify-center space-x-4">
              <Button onClick={onComplete} size="lg" className="bg-blue-600 hover:bg-blue-700">
                Return to Dashboard
              </Button>
              <Button onClick={() => {
                setPhase('instructions');
                setCurrentQuestion(0);
                setAnswers([]);
                setSelectedAnswer(null);
                setShowFeedback(false);
              }} variant="outline" size="lg">
                Retake Drill
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <Card>
          <CardHeader>
            <CardTitle>Question Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {drillQuestions.map((question, index) => {
                const userAnswer = answers[index];
                const isCorrect = userAnswer === question.correct;
                
                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="text-sm">{question.question}</h4>
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Correct answer:</strong> {question.options[question.correct]}
                    </div>
                    {userAnswer !== -1 && userAnswer !== question.correct && (
                      <div className="text-sm text-red-600 mb-2">
                        <strong>Your answer:</strong> {question.options[userAnswer]}
                      </div>
                    )}
                    <div className="text-sm text-gray-700">
                      {question.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}