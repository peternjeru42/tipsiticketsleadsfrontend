'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { importsApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadDropzone } from '@/components/imports/UploadDropzone';
import { ImportOptionsPanel } from '@/components/imports/ImportOptionsPanel';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2 } from 'lucide-react';

const EXPECTED_FIELDS = [
  'Organizer/Company',
  'Website',
  'Email',
  'Phone',
  'Upcoming events',
  'What they\'re about',
];

export default function UploadLeadsPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [importId, setImportId] = useState<string | null>(null);

  const [options, setOptions] = useState({
    merge_existing: true,
    auto_enrich: false,
    auto_generate_drafts: false,
    require_approval: true,
  });

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setUploadSuccess(false);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const response = await importsApi.create(file, options);
      setUploadSuccess(true);
      setImportId(response.import_id);

      // Auto-redirect after 2 seconds
      setTimeout(() => {
        router.push(`/protected/imports/${response.import_id}`);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  if (uploadSuccess && importId) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Upload Successful</h1>
          <p className="text-muted-foreground mt-1">Your leads are being processed...</p>
        </div>

        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Import Started</h2>
            <p className="text-muted-foreground mb-6">
              Import ID: <code className="bg-muted px-2 py-1 rounded">{importId}</code>
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecting to results page...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">Upload Leads</h1>
        <p className="text-muted-foreground mt-1">
          Upload a document containing organizer information to get started
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Upload Area */}
        <div className="lg:col-span-2 space-y-4">
          <UploadDropzone
            onFileSelect={handleFileSelect}
            loading={uploading}
            error={error || undefined}
          />

          {file && (
            <Card>
              <CardContent className="pt-4">
                <p className="text-sm font-medium mb-2">Selected file:</p>
                <div className="flex items-center justify-between bg-muted p-3 rounded">
                  <span className="text-sm truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Expected Fields</CardTitle>
              <CardDescription>
                Your file should contain these columns for best results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 md:grid-cols-2">
                {EXPECTED_FIELDS.map((field) => (
                  <li key={field} className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    {field}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          <ImportOptionsPanel options={options} onChange={setOptions} />

          <Button
            className="w-full"
            disabled={!file || uploading}
            onClick={handleUpload}
            size="lg"
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              'Upload & Process'
            )}
          </Button>

          {file && (
            <p className="text-xs text-muted-foreground text-center">
              Estimated processing time: 1-2 minutes
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
