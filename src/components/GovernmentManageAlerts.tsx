import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { AlertTriangle } from 'lucide-react';

interface Alert {
  id: string;
  type: 'earthquake' | 'flood' | 'cyclone' | 'fire';
  icon: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  region: string;
  timestamp: string;
  isActive: boolean;
}

async function fetchAlerts(): Promise<Alert[]> {
  const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
  const accessToken = session.access_token;

  if (!accessToken) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('http://localhost:3002/api/alerts', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
  });
  if (!response.ok) {
    throw new Error('Failed to fetch alerts');
  }
  return response.json();
}

async function saveAlerts(alerts: Alert[]): Promise<void> {
  const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
  const accessToken = session.access_token;

  if (!accessToken) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('http://localhost:3002/api/alerts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(alerts),
  });
  if (!response.ok) {
    throw new Error('Failed to save alerts');
  }
}

export function GovernmentManageAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [form, setForm] = useState<Partial<Alert>>({
    type: 'earthquake',
    icon: '🌍',
    title: '',
    message: '',
    severity: 'low',
    region: '',
    isActive: true,
  });

  useEffect(() => {
    fetchAlerts()
      .then((data) => {
        setAlerts(data);
        (window as any).updateLiveAlerts?.(data);
      })
      .catch((error) => {
        console.error('Error loading alerts:', error);
      });
  }, []);

  const handleInputChange = (field: keyof Alert, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addAlert = async () => {
    if (!form.title || !form.message || !form.region) {
      alert('Please fill in all required fields: Title, Message, Region.');
      return;
    }

    let updatedAlerts: Alert[];
    if (form.id) {
      updatedAlerts = alerts.map((alert) =>
        alert.id === form.id
          ? {
              ...alert,
              type: form.type!,
              icon: form.icon || '⚠️',
              title: form.title!,
              message: form.message!,
              severity: form.severity || 'low',
              region: form.region!,
              isActive: form.isActive ?? true,
              timestamp: new Date().toISOString(),
            }
          : alert
      );
    } else {
      const newAlert: Alert = {
        id: Date.now().toString(),
        type: form.type!,
        icon: form.icon || '⚠️',
        title: form.title!,
        message: form.message!,
        severity: form.severity || 'low',
        region: form.region!,
        timestamp: new Date().toISOString(),
        isActive: form.isActive ?? true,
      };
      updatedAlerts = [...alerts, newAlert];
    }

    try {
      await saveAlerts(updatedAlerts);
      setAlerts(updatedAlerts);
      (window as any).updateLiveAlerts?.(updatedAlerts);
      setForm({
        type: 'earthquake',
        icon: '🌍',
        title: '',
        message: '',
        severity: 'low',
        region: '',
        isActive: true,
      });
    } catch (error) {
      alert('Failed to save alerts');
      console.error(error);
    }
  };

  const removeAlert = async (id: string) => {
    const updatedAlerts = alerts.filter((alert) => alert.id !== id);
    try {
      await saveAlerts(updatedAlerts);
      setAlerts(updatedAlerts);
      (window as any).updateLiveAlerts?.(updatedAlerts);
    } catch (error) {
      alert('Failed to remove alert');
      console.error(error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <AlertTriangle className="w-6 h-6 text-red-600" />
        Manage Live Alerts
      </h2>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 font-semibold">Type</label>
          <select
            value={form.type}
            onChange={(e) => handleInputChange('type', e.target.value as Alert['type'])}
            className="w-full border rounded px-3 py-2"
          >
            <option value="earthquake">Earthquake</option>
            <option value="flood">Flood</option>
            <option value="cyclone">Cyclone</option>
            <option value="fire">Fire</option>
          </select>
        </div>

        <div>
          <label className="block mb-1 font-semibold">Icon (Emoji)</label>
          <input
            type="text"
            maxLength={2}
            value={form.icon}
            onChange={(e) => handleInputChange('icon', e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Title</label>
          <Input
            value={form.title || ''}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Alert title"
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Region</label>
          <Input
            value={form.region || ''}
            onChange={(e) => handleInputChange('region', e.target.value)}
            placeholder="Region name"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block mb-1 font-semibold">Message</label>
          <Textarea
            value={form.message || ''}
            onChange={(e) => handleInputChange('message', e.target.value)}
            placeholder="Alert message"
            rows={3}
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Severity</label>
          <select
            value={form.severity}
            onChange={(e) => handleInputChange('severity', e.target.value as Alert['severity'])}
            className="w-full border rounded px-3 py-2"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isActive ?? true}
            onChange={(e) => handleInputChange('isActive', e.target.checked)}
            id="isActive"
          />
          <label htmlFor="isActive" className="select-none">Active</label>
        </div>
      </div>

      <Button onClick={addAlert} className="mb-6">
        Add / Update Alert
      </Button>

      <div>
        {alerts.length === 0 && <p>No alerts configured.</p>}
        {alerts.map((alert) => (
          <Card key={alert.id} className="mb-4 p-4 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <span className="text-3xl">{alert.icon}</span>
              <div>
                <h3 className="font-semibold">{alert.title}</h3>
                <p className="text-sm text-muted-foreground">{alert.message}</p>
                <Badge variant="secondary" className="mt-1">
                  {alert.region} - {alert.severity}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setForm(alert)}>
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={() => removeAlert(alert.id)}>
                Remove
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
