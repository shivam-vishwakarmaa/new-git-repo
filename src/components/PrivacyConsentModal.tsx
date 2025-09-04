import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Shield, Lock, Eye, Database } from 'lucide-react';

interface PrivacyConsentModalProps {
  isOpen: boolean;
  userRole: string;
  isMinor?: boolean;
  onAccept: (consents: Record<string, boolean>) => void;
  onDecline: () => void;
}

export function PrivacyConsentModal({ 
  isOpen, 
  userRole, 
  isMinor = false, 
  onAccept, 
  onDecline 
}: PrivacyConsentModalProps) {
  const [consents, setConsents] = useState({
    dataCollection: false,
    locationTracking: false,
    emergencySharing: false,
    analyticsTracking: false,
    parentalNotification: isMinor ? false : true,
  });

  const handleConsentChange = (key: string, value: boolean) => {
    setConsents(prev => ({ ...prev, [key]: value }));
  };

  const canProceed = () => {
    if (isMinor) {
      return consents.parentalNotification && consents.emergencySharing;
    }
    return consents.dataCollection && consents.emergencySharing;
  };

  const handleAccept = () => {
    if (canProceed()) {
      onAccept(consents);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-semibold">Privacy & Consent</h2>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <p className="text-sm">
              DPRES is committed to protecting your privacy. This educational prototype collects 
              minimal data necessary for disaster preparedness training and emergency response.
            </p>
          </div>

          {isMinor && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-4 h-4 text-yellow-600" />
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Parental Consent Required</h3>
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                As a minor, parental or guardian consent is required to participate in the DPRES system.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Database className="w-4 h-4" />
              Data Collection Permissions
            </h3>

            {/* Basic Data Collection */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="dataCollection"
                checked={consents.dataCollection}
                onCheckedChange={(checked) => handleConsentChange('dataCollection', !!checked)}
              />
              <div className="flex-1">
                <label htmlFor="dataCollection" className="font-medium cursor-pointer">
                  Basic Learning Data Collection
                </label>
                <p className="text-sm text-muted-foreground">
                  Collect lesson progress, quiz scores, and learning achievements for educational purposes.
                </p>
              </div>
            </div>

            {/* Location Tracking */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="locationTracking"
                checked={consents.locationTracking}
                onCheckedChange={(checked) => handleConsentChange('locationTracking', !!checked)}
              />
              <div className="flex-1">
                <label htmlFor="locationTracking" className="font-medium cursor-pointer">
                  Location-Based Services (Optional)
                </label>
                <p className="text-sm text-muted-foreground">
                  Enable location services for region-specific alerts and nearby shelter information.
                </p>
              </div>
            </div>

            {/* Emergency Sharing */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="emergencySharing"
                checked={consents.emergencySharing}
                onCheckedChange={(checked) => handleConsentChange('emergencySharing', !!checked)}
                className="border-red-300 data-[state=checked]:bg-red-600"
              />
              <div className="flex-1">
                <label htmlFor="emergencySharing" className="font-medium cursor-pointer text-red-700 dark:text-red-400">
                  Emergency Data Sharing (Required)
                </label>
                <p className="text-sm text-muted-foreground">
                  Share essential information with emergency responders during disaster situations.
                </p>
              </div>
            </div>

            {/* Analytics */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="analyticsTracking"
                checked={consents.analyticsTracking}
                onCheckedChange={(checked) => handleConsentChange('analyticsTracking', !!checked)}
              />
              <div className="flex-1">
                <label htmlFor="analyticsTracking" className="font-medium cursor-pointer">
                  Anonymous Usage Analytics (Optional)
                </label>
                <p className="text-sm text-muted-foreground">
                  Help improve the platform with anonymous usage data and feature effectiveness.
                </p>
              </div>
            </div>

            {/* Parental Notification for Minors */}
            {isMinor && (
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="parentalNotification"
                  checked={consents.parentalNotification}
                  onCheckedChange={(checked) => handleConsentChange('parentalNotification', !!checked)}
                  className="border-yellow-300 data-[state=checked]:bg-yellow-600"
                />
                <div className="flex-1">
                  <label htmlFor="parentalNotification" className="font-medium cursor-pointer text-yellow-700 dark:text-yellow-400">
                    Parental/Guardian Consent (Required)
                  </label>
                  <p className="text-sm text-muted-foreground">
                    I confirm that a parent or guardian has given permission for this account.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-4 h-4 text-green-600" />
              <h4 className="font-semibold text-green-800 dark:text-green-400">Data Security</h4>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• All data is encrypted in transit and at rest</li>
              <li>• Personal information is never sold to third parties</li>
              <li>• You can request data deletion at any time</li>
              <li>• Emergency data sharing only occurs during active disasters</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <Button 
            variant="outline" 
            onClick={onDecline}
            className="flex-1"
          >
            Decline
          </Button>
          <Button 
            onClick={handleAccept}
            disabled={!canProceed()}
            className="flex-1"
          >
            Accept & Continue
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          By continuing, you agree to our Terms of Service and Privacy Policy. 
          You can modify these preferences in your account settings.
        </p>
      </Card>
    </div>
  );
}