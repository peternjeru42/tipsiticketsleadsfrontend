'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ImportOptionsPanelProps {
  options: {
    merge_existing: boolean;
    auto_enrich: boolean;
    auto_generate_drafts: boolean;
    require_approval: boolean;
  };
  onChange: (options: any) => void;
}

export function ImportOptionsPanel({ options, onChange }: ImportOptionsPanelProps) {
  const handleToggle = (key: string) => {
    onChange({
      ...options,
      [key]: !options[key as keyof typeof options],
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import Options</CardTitle>
        <CardDescription>Configure how this import should be processed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Checkbox
            id="merge_existing"
            checked={options.merge_existing}
            onCheckedChange={() => handleToggle('merge_existing')}
          />
          <Label htmlFor="merge_existing" className="cursor-pointer flex-1">
            <div className="font-medium">Merge missing fields into existing clients</div>
            <p className="text-xs text-muted-foreground">
              Update existing client records with new information from this import
            </p>
          </Label>
        </div>

        <div className="flex items-center gap-3">
          <Checkbox
            id="auto_enrich"
            checked={options.auto_enrich}
            onCheckedChange={() => handleToggle('auto_enrich')}
          />
          <Label htmlFor="auto_enrich" className="cursor-pointer flex-1">
            <div className="font-medium">Auto-enqueue enrichment after import</div>
            <p className="text-xs text-muted-foreground">
              Automatically research websites for imported leads
            </p>
          </Label>
        </div>

        <div className="flex items-center gap-3">
          <Checkbox
            id="auto_generate_drafts"
            checked={options.auto_generate_drafts}
            onCheckedChange={() => handleToggle('auto_generate_drafts')}
          />
          <Label htmlFor="auto_generate_drafts" className="cursor-pointer flex-1">
            <div className="font-medium">Auto-generate drafts after enrichment</div>
            <p className="text-xs text-muted-foreground">
              Automatically create proposal drafts for leads
            </p>
          </Label>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t">
          <Checkbox
            id="require_approval"
            checked={options.require_approval}
            onCheckedChange={() => handleToggle('require_approval')}
          />
          <Label htmlFor="require_approval" className="cursor-pointer flex-1">
            <div className="font-medium">Require approval before sending</div>
            <p className="text-xs text-muted-foreground">
              Drafts must be manually approved before proposals are sent (recommended)
            </p>
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}
