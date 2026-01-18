'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const [fromName, setFromName] = useState('TipsiTickets Team');
  const [signature, setSignature] = useState('');
  const [dailySendCap, setDailySendCap] = useState('500');
  const [saving, setSaving] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveSuccess(false);
      // TODO: Call API to save settings
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleTestSmtp = async () => {
    try {
      setTestingSmtp(true);
      // TODO: Call API to test SMTP
      await new Promise((resolve) => setTimeout(resolve, 2000));
      alert('SMTP connection successful!');
    } catch (err) {
      alert('SMTP test failed. Please check your configuration.');
      console.error('SMTP test failed:', err);
    } finally {
      setTestingSmtp(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure your outreach dashboard</p>
      </div>

      <Tabs defaultValue="email" className="space-y-4">
        <TabsList>
          <TabsTrigger value="email">Email Configuration</TabsTrigger>
          <TabsTrigger value="limits">Sending Limits</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        {/* Email Configuration Tab */}
        <TabsContent value="email" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sending Identity</CardTitle>
              <CardDescription>
                Configure how your proposals will appear in recipients' inboxes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* From Email (Read-only) */}
              <div className="space-y-2">
                <Label htmlFor="from-email">From Email</Label>
                <Input
                  id="from-email"
                  type="email"
                  value="events@tipsitickets.com"
                  readOnly
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  This email address is managed by your organization
                </p>
              </div>

              {/* From Name */}
              <div className="space-y-2">
                <Label htmlFor="from-name">From Name</Label>
                <Input
                  id="from-name"
                  placeholder="Your name or team name"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  How your name will appear as the sender
                </p>
              </div>

              {/* Signature */}
              <div className="space-y-2">
                <Label htmlFor="signature">Email Signature</Label>
                <Textarea
                  id="signature"
                  placeholder="Add a signature block to all outgoing emails (optional)"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  This will be appended to all proposal emails
                </p>
              </div>

              {/* SMTP Test */}
              <div className="pt-4 border-t">
                <h3 className="font-medium mb-3">SMTP Configuration</h3>
                <Button
                  variant="outline"
                  onClick={handleTestSmtp}
                  disabled={testingSmtp}
                >
                  {testingSmtp ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test SMTP Connection'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sending Limits Tab */}
        <TabsContent value="limits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sending Limits</CardTitle>
              <CardDescription>
                Control how many proposals can be sent per day
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="daily-cap">Daily Send Cap</Label>
                <div className="flex gap-2">
                  <Input
                    id="daily-cap"
                    type="number"
                    min="1"
                    max="10000"
                    value={dailySendCap}
                    onChange={(e) => setDailySendCap(e.target.value)}
                    className="max-w-xs"
                  />
                  <span className="text-sm text-muted-foreground py-2">emails per day</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Maximum number of proposals that can be sent in a 24-hour period. This helps maintain
                  deliverability and prevents rate limiting.
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  Current usage: 324 / 500 emails sent today (64%)
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Requirements</CardTitle>
              <CardDescription>
                Control when human approval is needed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Approval workflows help prevent sending errors and ensure quality control.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-muted rounded">
                  <input
                    type="checkbox"
                    id="require-approval"
                    defaultChecked={true}
                    className="rounded"
                  />
                  <label htmlFor="require-approval" className="text-sm font-medium cursor-pointer flex-1">
                    Require approval before sending proposals
                  </label>
                </div>
                <p className="text-xs text-muted-foreground px-3">
                  Recommended: Enables review of generated content before sending
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Section */}
      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Settings'
          )}
        </Button>
        {saveSuccess && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-sm">Settings saved successfully</span>
          </div>
        )}
      </div>
    </div>
  );
}
