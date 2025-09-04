import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const FAQ_RESPONSES = {
  en: {
    earthquake: "During an earthquake: DROP to hands and knees, take COVER under a desk or table, and HOLD ON until shaking stops. If outdoors, move away from buildings and trees.",
    fire: "Fire safety: Stay low to avoid smoke, feel doors before opening, have multiple escape routes planned, and never use elevators during a fire.",
    flood: "Flood preparedness: Move to higher ground immediately, avoid walking or driving through flood water, and listen for emergency updates on radio.",
    cyclone: "Cyclone safety: Stay indoors away from windows, prepare emergency supplies, and follow evacuation orders if issued by authorities.",
    emergency: "In emergencies: Call 112 for immediate help, stay calm, and follow your emergency preparedness plan.",
    drill: "Virtual drills help you practice emergency responses in a safe environment. Complete them regularly to improve your preparedness.",
    points: "Earn points by completing lessons, virtual drills, and quizzes. Points help you level up and unlock new badges!",
    badges: "Badges are earned for achievements like completing modules, high quiz scores, and consistent learning streaks.",
    panic: "The panic button sends your location to emergency services and contacts. Use only in real emergencies.",
    default: "I'm here to help! You can ask me about disaster preparedness, emergency procedures, virtual drills, points system, or how to use any feature of the DPRES platform."
  },
  hi: {
    earthquake: "भूकंप के दौरान: जमीन पर बैठ जाएं, मेज के नीचे सुरक्षा लें, और हिलना बंद होने तक पकड़े रहें।",
    fire: "आग की सुरक्षा: धुएं से बचने के लिए नीचे रहें, दरवाजे खोलने से पहले गर्मी जांचें।",
    flood: "बाढ़ की तैयारी: तुरंत ऊंची जगह पर जाएं, बाढ़ के पानी में न चलें।",
    cyclone: "चक्रवात सुरक्षा: खिड़कियों से दूर घर के अंदर रहें, आपातकालीन सामान तैयार रखें।",
    emergency: "आपातकाल में: तुरंत मदद के लिए 112 पर कॉल करें।",
    drill: "वर्चुअल ड्रिल आपको सुरक्षित माहौल में आपातकालीन तैयारी का अभ्यास कराते हैं।",
    points: "पाठ पूरे करने, ड्रिल करने और क्विज़ पास करने पर अंक मिलते हैं।",
    badges: "उपलब्धियों के लिए बैज मिलते हैं जैसे मॉड्यूल पूरे करना और अच्छे स्कोर।",
    panic: "पैनिक बटन आपका स्थान आपातकालीन सेवाओं को भेजता है। केवल वास्तविक आपातकाल में उपयोग करें।",
    default: "मुझे खुशी होगी आपकी मदद करने में! आप आपदा की तैयारी, आपातकालीन प्रक्रियाओं, या प्लेटफॉर्म के उपयोग के बारे में पूछ सकते हैं।"
  },
  pa: {
    earthquake: "ਭੂਚਾਲ ਦੌਰਾਨ: ਹੱਥਾਂ ਅਤੇ ਗੋਡਿਆਂ ਉੱਤੇ ਬੈਠੋ, ਮੇਜ਼ ਹੇਠ ਪਨਾਹ ਲਓ।",
    fire: "ਅੱਗ ਦੀ ਸੁਰੱਖਿਆ: ਧੂੰਏਂ ਤੋਂ ਬਚਣ ਲਈ ਹੇਠਾਂ ਰਹੋ।",
    flood: "ਹੜ੍ਹ ਦੀ ਤਿਆਰੀ: ਤੁਰੰਤ ਉੱਚੀ ਜਗ੍ਹਾ ਉੱਤੇ ਜਾਓ।",
    cyclone: "ਚਕਰਵਾਤ ਸੁਰੱਖਿਆ: ਖਿੜਕੀਆਂ ਤੋਂ ਦੂਰ ਘਰ ਦੇ ਅੰਦਰ ਰਹੋ।",
    emergency: "ਐਮਰਜੈਂਸੀ ਵਿੱਚ: ਤੁਰੰਤ ਮਦਦ ਲਈ 112 ਤੇ ਕਾਲ ਕਰੋ।",
    drill: "ਵਰਚੁਅਲ ਡ੍ਰਿਲ ਤੁਹਾਨੂੰ ਸੁਰੱਖਿਤ ਮਾਹੌਲ ਵਿੱਚ ਅਭਿਆਸ ਕਰਾਉਂਦੇ ਹਨ।",
    points: "ਪਾਠ ਪੂਰੇ ਕਰਨ ਅਤੇ ਡ੍ਰਿਲ ਕਰਨ ਨਾਲ ਅੰਕ ਮਿਲਦੇ ਹਨ।",
    badges: "ਉਪਲਬਧੀਆਂ ਲਈ ਬੈਜ ਮਿਲਦੇ ਹਨ।",
    panic: "ਪੈਨਿਕ ਬਟਨ ਐਮਰਜੈਂਸੀ ਸੇਵਾਵਾਂ ਨੂੰ ਤੁਹਾਡਾ ਸਵਾਲ ਭੇਜਦਾ ਹੈ।",
    default: "ਮੈਂ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ! ਤੁਸੀਂ ਆਫ਼ਤ ਦੀ ਤਿਆਰੀ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।"
  }
};

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: 'Hello! I\'m DPRES Assistant. Ask me about disaster preparedness, emergency procedures, or how to use the platform.',
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { language = 'en' } = useTheme() || {}; // Default to 'en' if useTheme doesn't work

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    const langKey = (['en', 'hi', 'pa'].includes(language) ? language : 'en') as keyof typeof FAQ_RESPONSES;
    const responses = FAQ_RESPONSES[langKey];
    
    // Check for specific keywords in any language
    if (lowerMessage.includes('earthquake') || lowerMessage.includes('भूकंप') || lowerMessage.includes('ਭੂਚਾਲ')) {
      return responses.earthquake;
    }
    if (lowerMessage.includes('fire') || lowerMessage.includes('आग') || lowerMessage.includes('ਅੱਗ')) {
      return responses.fire;
    }
    if (lowerMessage.includes('flood') || lowerMessage.includes('बाढ़') || lowerMessage.includes('ਹੜ੍ਹ')) {
      return responses.flood;
    }
    if (lowerMessage.includes('cyclone') || lowerMessage.includes('चक्रवात') || lowerMessage.includes('ਚਕਰਵਾਤ')) {
      return responses.cyclone;
    }
    if (lowerMessage.includes('emergency') || lowerMessage.includes('आपातकाल') || lowerMessage.includes('ਐਮਰਜੈਂਸੀ')) {
      return responses.emergency;
    }
    if (lowerMessage.includes('drill') || lowerMessage.includes('ड्रिल') || lowerMessage.includes('ਡ੍ਰਿਲ')) {
      return responses.drill;
    }
    if (lowerMessage.includes('points') || lowerMessage.includes('अंक') || lowerMessage.includes('ਅੰਕ')) {
      return responses.points;
    }
    if (lowerMessage.includes('badge') || lowerMessage.includes('बैज') || lowerMessage.includes('ਬੈਜ')) {
      return responses.badges;
    }
    if (lowerMessage.includes('panic') || lowerMessage.includes('पैनिक') || lowerMessage.includes('ਪੈਨਿਕ')) {
      return responses.panic;
    }
    
    return responses.default;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: getResponse(inputValue),
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-lg hover:scale-110 transition-transform bg-primary text-primary-foreground"
        size="lg"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40 w-80 h-96 animate-fade-in">
          <Card className="flex flex-col h-full shadow-xl">
            {/* Header */}
            <div className="p-4 border-b bg-primary text-primary-foreground rounded-t-lg">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <div>
                  <h3 className="font-semibold">DPRES Assistant</h3>
                  <p className="text-xs opacity-90">
                    {language === 'hi' ? 'आपदा तैयारी सहायक' 
                     : language === 'pa' ? 'ਆਫ਼ਤ ਤਿਆਰੀ ਸਹਾਇਕ'
                     : 'Disaster Preparedness Helper'}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.type === 'bot' && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <Bot className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                  <div
                    className={`max-w-[70%] p-3 rounded-lg text-sm ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <p>{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                  {message.type === 'user' && (
                    <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <User className="w-3 h-3 text-secondary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="w-3 h-3 text-primary-foreground" />
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    language === 'hi' ? 'अपना प्रश्न लिखें...'
                    : language === 'pa' ? 'ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ...'
                    : 'Ask me anything...'
                  }
                  className="flex-1"
                  disabled={isTyping}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  size="sm"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}