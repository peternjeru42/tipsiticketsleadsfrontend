'use client';

import React from "react"

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { draftsApi, clientsApi } from '@/lib/api';
import { Draft, Enrichment } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Loader2, Save, CheckCircle2, X } from 'lucide-react';

interface PageProps {
  params: {
    draftId: string;
  };
}

export default function DraftDetailPage({ params }: PageProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [enrichment, setEnrichment] = useState<Enrichment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const draftData = await draftsApi.get(params.draftId);
        setDraft(draftData);
        setSubject(draftData.subject);
        setBody(draftData.body);

        // Fetch enrichment
        const enrichmentData = await clientsApi
          .getEnrichment(draftData.client_id)
          .catch(() => null);
        setEnrichment(enrichmentData);
      } catch (err) {
        console.error('Failed to load draft:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.draftId]);

  const handleSubjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubject(e.target.value);
    setHasChanges(true);
  };

  const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBody(e.target.value);
    setHasChanges(true);
  };

  const handleSaveChanges = async () => {
    if (!draft || !hasChanges) return;

    try {
      setSaving(true);
      await draftsApi.update(draft.draft_id, subject, body);
      setHasChanges(false);
      // Refresh draft
      const updated = await draftsApi.get(params.draftId);
      setDraft(updated);
    } catch (err) {
      console.error('Failed to save changes:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleApproveAndSend = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      if (hasChanges) {
        await draftsApi.update(draft.draft_id, subject, body);
      }
      await draftsApi.approve(draft.draft_id, true);
      router.push('/protected/emails');
    } catch (err) {
      console.error('Failed to approve and send:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      if (hasChanges) {
        await draftsApi.update(draft.draft_id, subject, body);
      }
      await draftsApi.approve(draft.draft_id, false);
      router.push('/protected/drafts');
    } catch (err) {
      console.error('Failed to approve:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      await draftsApi.reject(draft.draft_id, rejectReason);
      router.push('/protected/drafts');
    } catch (err) {
      console.error('Failed to reject draft:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading draft...</p>
        </div>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Draft not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Draft Review</h1>
        <p className="text-muted-foreground mt-1">
          Client: <span className="font-medium">{draft.client_name}</span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Draft Editor */}
        <div className="lg:col-span-2 space-y-6">
          {/* Subject */}
          <Card>
            <CardHeader>
              <CardTitle>Subject Line</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={subject}
                onChange={handleSubjectChange}
                placeholder="Email subject..."
                className="text-base"
              />
            </CardContent>
          </Card>

          {/* Body */}
          <Card>
            <CardHeader>
              <CardTitle>Email Body</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={body}
                onChange={handleBodyChange}
                placeholder="Email body..."
                rows={12}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            {hasChanges && (
              <Button
                variant="outline"
                onClick={handleSaveChanges}
                disabled={saving}
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            )}

            {draft.status === 'PENDING_REVIEW' && (
              <>
                <Button
                  onClick={handleApproveAndSend}
                  disabled={saving}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Approve & Send
                </Button>

                <Button
                  variant="outline"
                  onClick={handleApprove}
                  disabled={saving}
                >
                  Approve (send later)
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogTitle>Reject Draft</AlertDialogTitle>
                    <AlertDialogDescription>
                      <p className="mb-4">
                        Provide a reason for rejecting this draft (optional):
                      </p>
                      <Textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Rejection reason..."
                        rows={4}
                      />
                    </AlertDialogDescription>
                    <div className="flex gap-2 justify-end pt-4">
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleReject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Reject
                      </AlertDialogAction>
                    </div>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        </div>

        {/* Enrichment/Evidence Panel */}
        <div className="space-y-4">
          {enrichment ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Personalization Evidence</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {enrichment.website_summary && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-2">
                        Website Summary
                      </p>
                      <p className="text-sm line-clamp-4">
                        {enrichment.website_summary}
                      </p>
                    </div>
                  )}

                  {enrichment.key_points && enrichment.key_points.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-2">
                        Key Points
                      </p>
                      <ul className="space-y-1">
                        {enrichment.key_points.slice(0, 3).map((point, i) => (
                          <li
                            key={i}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            <span className="text-primary mt-0.5">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-4">
                  <p className="text-xs font-medium text-green-900">
                    ✓ Rich personalization data available
                  </p>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Enrichment Data</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  No enrichment data available for this client yet.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium capitalize">
                {draft.status.replace(/_/g, ' ').toLowerCase()}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
