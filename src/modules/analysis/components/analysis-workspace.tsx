'use client';

import { useEffect, useMemo, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { AnalysisDto, RequirementLabel } from '@/shared/schemas/analysis';
import {
  fetchLatestAnalysis,
  fetchOriginalRequest,
  runProjectAnalysis,
  SAMPLE_REQUEST_PRESETS,
} from '../client/analysis-client';
import { LabelBadge, TrustBadge } from './label-badge';
import { OriginalRequestPanel } from './original-request-panel';

const MAX_REQUEST_WORDS = 1500;

type LabelFilter = 'all' | RequirementLabel;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function AnalysisWorkspace({
  projectId,
  mockMode = false,
}: {
  projectId: string;
  mockMode?: boolean;
}) {
  const [requestText, setRequestText] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisDto | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [labelFilter, setLabelFilter] = useState<LabelFilter>('all');
  const [activeItemKey, setActiveItemKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingInitial(true);
      setErrorMessage(null);
      try {
        const [latest, original] = await Promise.all([
          fetchLatestAnalysis(projectId, { mock: mockMode }),
          fetchOriginalRequest(projectId, { mock: mockMode }).catch(() => null),
        ]);
        if (cancelled) return;
        if (latest) {
          setAnalysis(latest);
        }
        if (original) {
          setOriginalText(original.text);
          setRequestText(original.text);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Failed to load analysis data.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingInitial(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [projectId, mockMode]);

  const wordCount = useMemo(() => countWords(requestText), [requestText]);
  const isOverLimit = wordCount > MAX_REQUEST_WORDS;

  const counts = useMemo(() => {
    const reqs = analysis?.requirements ?? [];
    return {
      all: reqs.length,
      confirmed: reqs.filter((r) => r.label === 'confirmed').length,
      unclear: reqs.filter((r) => r.label === 'unclear').length,
      missing: reqs.filter((r) => r.label === 'missing').length,
    };
  }, [analysis]);

  const filteredRequirements = useMemo(() => {
    const reqs = analysis?.requirements ?? [];
    if (labelFilter === 'all') return reqs;
    return reqs.filter((r) => r.label === labelFilter);
  }, [analysis, labelFilter]);

  async function handleAnalyze() {
    const trimmed = requestText.trim();
    if (!trimmed) {
      setErrorMessage('Please paste a client request or load a sample before analyzing.');
      return;
    }
    if (isOverLimit) {
      setErrorMessage(
        `Request is ${wordCount} words. Please keep it under ${MAX_REQUEST_WORDS} words.`,
      );
      return;
    }

    setAnalyzing(true);
    setErrorMessage(null);
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}`;
      const result = await runProjectAnalysis(
        projectId,
        {
          trigger: 'initial',
          request_text: trimmed,
          idempotency_key: idempotencyKey,
        },
        { mock: mockMode },
      );
      setAnalysis(result);
      setOriginalText(trimmed);
      setActiveItemKey(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Analysis failed. Your request text has been kept so you can retry.',
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSelectSample(key: string | null) {
    if (!key) return;
    const preset = SAMPLE_REQUEST_PRESETS.find((s) => s.key === key);
    if (preset) {
      setRequestText(preset.text);
      setErrorMessage(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Requirement Analysis</h1>
          <p className="text-sm text-muted-foreground">
            Paste one client request. Confirmed items require an exact verified quote.
          </p>
        </div>
        {mockMode && (
          <Badge variant="secondary">Mock mode (fixtures)</Badge>
        )}
      </div>

      {errorMessage && (
        <Alert variant="destructive" role="alert">
          <AlertTitle>Analysis attention needed</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Client Request Input</CardTitle>
              <CardDescription>
                Saved unchanged as the read-only source of truth once analyzed.
              </CardDescription>
            </div>
            <Select onValueChange={handleSelectSample}>
              <SelectTrigger className="w-[260px]" aria-label="Load sample request">
                <SelectValue placeholder="Load sample request..." />
              </SelectTrigger>
              <SelectContent>
                {SAMPLE_REQUEST_PRESETS.map((sample) => (
                  <SelectItem key={sample.key} value={sample.key}>
                    {sample.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="Paste the client's original request here (e.g. Build a modern website quickly)..."
            rows={5}
            aria-label="Client request text"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs ${
                isOverLimit ? 'font-medium text-destructive' : 'text-muted-foreground'
              }`}
            >
              {wordCount} / {MAX_REQUEST_WORDS} words
            </span>
            <Button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || isOverLimit}
            >
              {analyzing ? 'Analyzing...' : 'Analyze Request'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loadingInitial ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Loading analysis...
          </CardContent>
        </Card>
      ) : !analysis ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No analysis yet. Paste a request or load a sample above to run the first analysis.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <OriginalRequestPanel
              text={originalText}
              requirements={analysis.requirements}
              activeItemKey={activeItemKey}
              onSelectItem={(key) => setActiveItemKey(key)}
            />

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Vague Terms ({analysis.vague_terms.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analysis.vague_terms.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No vague terms flagged.</p>
                ) : (
                  <ul className="space-y-2">
                    {analysis.vague_terms.map((vt, idx) => (
                      <li
                        key={`${vt.term}-${idx}`}
                        className="rounded-md border p-2.5 text-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">&ldquo;{vt.quote}&rdquo;</span>
                          <Badge variant="outline">
                            {vt.source === 'builtin' ? 'Built-in scan' : 'AI scan'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{vt.reason}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <Tabs defaultValue="items">
              <TabsList className="flex flex-wrap">
                <TabsTrigger value="items">
                  Items ({analysis.requirements.length})
                </TabsTrigger>
                <TabsTrigger value="modules">
                  Modules ({analysis.modules.length})
                </TabsTrigger>
                <TabsTrigger value="questions">
                  Question Drafts ({analysis.questions.length})
                </TabsTrigger>
                <TabsTrigger value="recommendations">
                  Recommendations ({analysis.recommendations.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="items" className="space-y-3 pt-2">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter items by label">
                  {(
                    [
                      ['all', `All (${counts.all})`],
                      ['confirmed', `Confirmed (${counts.confirmed})`],
                      ['unclear', `Unclear (${counts.unclear})`],
                      ['missing', `Missing (${counts.missing})`],
                    ] as const
                  ).map(([value, text]) => (
                    <Button
                      key={value}
                      type="button"
                      size="sm"
                      variant={labelFilter === value ? 'default' : 'outline'}
                      onClick={() => setLabelFilter(value)}
                    >
                      {text}
                    </Button>
                  ))}
                </div>

                {filteredRequirements.length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                      No items match this filter.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-2.5">
                    {filteredRequirements.map((req) => {
                      const isSelected = activeItemKey === req.item_key;
                      return (
                        <Card
                          key={req.id}
                          className={isSelected ? 'ring-2 ring-amber-500' : undefined}
                        >
                          <CardContent className="space-y-2 pt-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">
                                  {req.item_key}
                                </span>
                                <LabelBadge label={req.label} />
                                <TrustBadge
                                  trustSource={req.trust_source}
                                  quoteVerified={req.quote_verified}
                                  label={req.label}
                                />
                                <Badge variant="outline">{req.kind}</Badge>
                              </div>
                              {req.quote && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setActiveItemKey(req.item_key)}
                                >
                                  Highlight quote
                                </Button>
                              )}
                            </div>
                            <p className="text-sm">{req.description}</p>
                            {req.quote && (
                              <p className="rounded bg-muted px-2.5 py-1.5 text-xs">
                                Quote: &ldquo;{req.quote}&rdquo;
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="modules" className="space-y-3 pt-2">
                {analysis.modules.length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                      No separate modules needed for this request.
                    </CardContent>
                  </Card>
                ) : (
                  analysis.modules.map((mod) => (
                    <Card key={mod.key}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="text-base">{mod.name}</CardTitle>
                          <Badge variant={mod.type === 'custom' ? 'secondary' : 'outline'}>
                            {mod.type === 'custom' ? 'Custom module' : 'Standard module'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-1 text-xs text-muted-foreground">
                        <p>Items: {mod.sub_item_ids.join(', ') || 'None'}</p>
                        <p>Depends on: {mod.depends_on.join(', ') || 'None'}</p>
                        <p>Unresolved: {mod.unresolved_item_ids.join(', ') || 'None'}</p>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="questions" className="space-y-2.5 pt-2">
                {analysis.questions.length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                      No draft questions generated.
                    </CardContent>
                  </Card>
                ) : (
                  analysis.questions.map((q) => (
                    <Card key={q.id}>
                      <CardContent className="space-y-1.5 pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline">Priority: {q.priority}</Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            Linked: {q.linked_item_keys.join(', ')}
                          </span>
                        </div>
                        <p className="text-sm font-medium">{q.text}</p>
                        {q.answer_options.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {q.answer_options.map((opt) => (
                              <Badge key={opt} variant="secondary">
                                {opt}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="recommendations" className="space-y-2.5 pt-2">
                <Alert>
                  <AlertTitle>Developer-only suggestions</AlertTitle>
                  <AlertDescription>
                    These technical recommendations are for your team only and are never shown to clients as requirements.
                  </AlertDescription>
                </Alert>
                {analysis.recommendations.length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                      No technical recommendations for this analysis.
                    </CardContent>
                  </Card>
                ) : (
                  analysis.recommendations.map((rec) => (
                    <Card key={rec.id}>
                      <CardContent className="space-y-1 pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary">Suggestion</Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {rec.linked_item_ids.join(', ')}
                          </span>
                        </div>
                        <p className="text-sm">{rec.text}</p>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
}
