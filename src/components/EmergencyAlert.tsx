import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AlertTriangle, X, Phone, MapPin, Clock } from 'lucide-react';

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

interface EmergencyAlertProps {
  alert: Alert | null;
  onDismiss: () => void;
  onPanicButton: () => void;
}

const alertIcons = {
  earthquake: '🌍',
  fire: '🔥',
  flood: '🌊',
  cyclone: '🌪'
};

const severityColors = {
  low: 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-500',
  medium: 'bg-orange-100 dark:bg-orange-900/20 border-orange-500',
  high: 'bg-red-100 dark:bg-red-900/20 border-red-500'
};

export function EmergencyAlert({ alert, onDismiss, onPanicButton }: EmergencyAlertProps) {
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (alert) {
      setIsVisible(true);
      setTimeRemaining(60);
      
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsVisible(false);
            setTimeout(onDismiss, 300);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    } else {
      setIsVisible(false);
    }
  }, [alert, onDismiss]);

  if (!alert || !isVisible) return null;

  const emergencyContacts = [
    { name: 'Emergency Services', number: '112' },
    { name: 'Fire Department', number: '101' },
    { name: 'Police', number: '100' },
    { name: 'Medical Emergency', number: '108' }
  ];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <Card className={`w-full max-w-md p-6 border-2 animate-shake ${severityColors[alert.severity]}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-pulse">
              {alertIcons[alert.type]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-red-800 dark:text-red-200">
                {alert.title}
              </h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {alert.region}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="text-red-600 hover:text-red-800"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mb-6">
          <p className="text-red-800 dark:text-red-200 font-medium mb-2">
            {alert.message}
          </p>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            Auto-dismiss in {timeRemaining}s
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <h3 className="font-semibold text-red-800 dark:text-red-200">
            Emergency Actions:
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {emergencyContacts.map((contact) => (
              <Button
                key={contact.number}
                variant="outline"
                size="sm"
                className="justify-start text-xs"
                onClick={() => window.open(`tel:${contact.number}`)}
              >
                <Phone className="w-3 h-3 mr-1" />
                {contact.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onDismiss}
            className="flex-1"
          >
            I'm Safe
          </Button>
          <Button
            onClick={onPanicButton}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white animate-heartbeat"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            PANIC HELP
          </Button>
        </div>

        <div className="mt-4 text-xs text-center text-muted-foreground">
          Stay calm and follow your emergency preparedness plan
        </div>
      </Card>
    </div>
  );
}