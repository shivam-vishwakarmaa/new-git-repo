import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Volume2, VolumeX, Eye, EyeOff, Type, Contrast } from 'lucide-react';

interface AccessibilityPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AccessibilityPanel({ isOpen, onClose }: AccessibilityPanelProps) {
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const speakText = (text: string) => {
    if (speechEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  const toggleSpeech = () => {
    setSpeechEnabled(!speechEnabled);
    if (!speechEnabled) {
      speakText('Text to speech enabled');
    } else {
      speechSynthesis.cancel();
    }
  };

  const toggleHighContrast = () => {
    setHighContrast(!highContrast);
    document.documentElement.style.filter = !highContrast 
      ? 'contrast(1.5) saturate(0.8)' 
      : '';
  };

  const toggleLargeText = () => {
    setLargeText(!largeText);
    document.documentElement.style.fontSize = !largeText ? '18px' : '14px';
  };

  const toggleReducedMotion = () => {
    setReducedMotion(!reducedMotion);
    document.documentElement.style.setProperty(
      '--animation-duration', 
      !reducedMotion ? '0.01ms' : '0.3s'
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Accessibility Settings
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="space-y-4">
          {/* Text to Speech */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <label>Text to Speech</label>
            </div>
            <Switch checked={speechEnabled} onCheckedChange={toggleSpeech} />
          </div>

          {/* High Contrast */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Contrast className="w-4 h-4" />
              <label>High Contrast</label>
            </div>
            <Switch checked={highContrast} onCheckedChange={toggleHighContrast} />
          </div>

          {/* Large Text */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className="w-4 h-4" />
              <label>Large Text</label>
            </div>
            <Switch checked={largeText} onCheckedChange={toggleLargeText} />
          </div>

          {/* Reduced Motion */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4" />
              <label>Reduce Motion</label>
            </div>
            <Switch checked={reducedMotion} onCheckedChange={toggleReducedMotion} />
          </div>
        </div>

        <div className="mt-6 text-sm text-muted-foreground">
          <p>These settings improve accessibility for users with visual impairments, hearing difficulties, or motion sensitivity.</p>
        </div>
      </Card>
    </div>
  );
}