'use client';

import { useEffect, useState } from 'react';
import { clientsApi, actionsApi } from '@/lib/api';
import { Client, Enrichment, Draft, EmailLog } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/ui/status-badge';
import { Loader2, Globe, Mail, Phone, ExternalLink } from 'lucide-react';

interface PageProps {
  params: {
    clientId: string;
  };
}

export default function ClientDetailPage({ params }: PageProps) {
  const [client, setClient] = useState<Client | null>(null);
  const [enrichment, setEnrichment] = useState<Enrichment | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [clientData, enrichmentData] = await Promise.all([
          clientsApi.get(params.clientId),
          clientsApi.getEnrichment(params.clientId).catch(() => null),
        ]);
        setClient(clientData);
        setEnrichment(enrichmentData);

        // Fetch additional data
        const emailData = await clientsApi.getEmailHistory(params.clientId, {
          page: 1,
          page_size: 10,
        });
        setEmails(emailData.emails);
      } catch (err) {
        console.error('Failed to load client data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.clientId]);

  const handleEnrichNow = async () => {
    if (!client) return;
    try {
      setActionLoading(true);
      await actionsApi.enqueueEnrichment([client.client_id]);
      // Trigger a refresh
      const updatedClient = await clientsApi.get(params.clientId);
      setClient(updatedClient);
    } catch (err) {
      console.error('Enrichment failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!client) return;
    try {
      setActionLoading(true);
      await actionsApi.generateDrafts([client.client_id]);
      // Refresh drafts
      window.location.href = '/protected/drafts';
    } catch (err) {
      console.error('Draft generation failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkDNC = async () => {
    if (!client) return;
    try {
      setActionLoading(true);
      await actionsApi.markDoNotContact([client.client_id]);
      const updatedClient = await clientsApi.get(params.clientId);
      setClient(updatedClient);
    } catch (err) {
      console.error('Failed to mark as DNC:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading client details...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Client not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{client.organizer_company}</h1>
          <p className="text-muted-foreground mt-1">
            Status: <StatusBadge status={client.status} className="ml-2" />
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleEnrichNow}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Enrich Now'
            )}
          </Button>
          <Button
            variant="outline"
            onClick={handleGenerateDraft}
            disabled={actionLoading || client.status === 'DO_NOT_CONTACT'}
          >
            Generate Draft
          </Button>
          {client.status !== 'DO_NOT_CONTACT' && (
            <Button
              variant="outline"
              onClick={handleMarkDNC}
              disabled={actionLoading}
            >
              Mark DNC
            </Button>
          )}
        </div>
      </div>

      {/* Profile and Tabs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {client.email && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium mb-1">
                  <Mail className="h-4 w-4" />
                  Email
                </div>
                <a
                  href={`mailto:${client.email}`}
                  className="text-sm text-primary hover:underline"
                >
                  {client.email}
                </a>
              </div>
            )}

            {client.phone && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium mb-1">
                  <Phone className="h-4 w-4" />
                  Phone
                </div>
                <p className="text-sm">{client.phone}</p>
              </div>
            )}

            {client.website && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium mb-1">
                  <Globe className="h-4 w-4" />
                  Website
                </div>
                <a
                  href={client.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  {new URL(client.website).hostname}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {client.about && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">About</p>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {client.about}
                </p>
              </div>
            )}

            {client.upcoming_events && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">Upcoming Events</p>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {client.upcoming_events}
                </p>
              </div>
            )}

            {client.last_proposal_sent_at && (
              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground">Last proposal sent</p>
                <p className="text-sm font-medium">
                  {new Date(client.last_proposal_sent_at).toLocaleDateString()}
                </p>
              </div>
            )}

            {client.total_proposals_sent && (
              <div>
                <p className="text-xs text-muted-foreground">Total proposals sent</p>
                <p className="text-sm font-medium">{client.total_proposals_sent}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="enrichment" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="enrichment">Enrichment</TabsTrigger>
              <TabsTrigger value="emails">Email History</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            {/* Enrichment Tab */}
            <TabsContent value="enrichment">
              <Card>
                <CardHeader>
                  <CardTitle>Website Enrichment</CardTitle>
                  {enrichment && (
                    <CardDescription>
                      Last enriched: {new Date(enrichment.last_enriched_at).toLocaleDateString()}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  {enrichment ? (
                    <>
                      {enrichment.website_summary && (
                        <div>
                          <p className="text-sm font-medium mb-2">Website Summary</p>
                          <p className="text-sm text-muted-foreground">
                            {enrichment.website_summary}
                          </p>
                        </div>
                      )}

                      {enrichment.key_points && enrichment.key_points.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-2">Key Points</p>
                          <ul className="space-y-1">
                            {enrichment.key_points.map((point, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {enrichment.pages_visited && enrichment.pages_visited.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-2">Pages Visited</p>
                          <ul className="space-y-1">
                            {enrichment.pages_visited.map((page, i) => (
                              <li key={i} className="text-sm text-muted-foreground truncate">
                                {page}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No enrichment data available. Click "Enrich Now" to gather information.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Email History Tab */}
            <TabsContent value="emails">
              <Card>
                <CardHeader>
                  <CardTitle>Email History</CardTitle>
                  <CardDescription>{emails.length} email{emails.length !== 1 ? 's' : ''}</CardDescription>
                </CardHeader>
                <CardContent>
                  {emails.length > 0 ? (
                    <div className="space-y-3">
                      {emails.map((email) => (
                        <div
                          key={email.email_id}
                          className="border-l-2 border-primary pl-4 py-2"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium">{email.subject}</p>
                            <StatusBadge status={email.status as any} />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(email.sent_at).toLocaleString()}
                          </p>
                          {email.error && (
                            <p className="text-xs text-red-600 mt-1">{email.error}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No emails sent yet</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                  <CardDescription>Internal notes and next steps</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Notes feature coming soon</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
