'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Globe,
  Loader2,
  Lock,
  Play,
  Search,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface OpenApiParameter {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
  schema?: Record<string, unknown>;
}

interface OpenApiOperation {
  summary?: string;
  description?: string;
  tags?: string[];
  security?: Array<Record<string, unknown>>;
  parameters?: OpenApiParameter[];
  requestBody?: {
    required?: boolean;
    content?: Record<string, { schema?: Record<string, unknown>; example?: unknown }>;
  };
  responses?: Record<
    string,
    {
      description?: string;
      content?: Record<string, { schema?: Record<string, unknown>; example?: unknown }>;
    }
  >;
}

interface OpenApiSpec {
  openapi: string;
  info?: {
    title?: string;
    version?: string;
    description?: string;
  };
  servers?: Array<{ url: string; description?: string }>;
  paths?: Record<string, Record<string, OpenApiOperation>>;
  components?: {
    schemas?: Record<string, unknown>;
  };
}

interface EndpointItem {
  id: string;
  method: string;
  path: string;
  tag: string;
  operation: OpenApiOperation;
  requiresAuth: boolean;
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-emerald-600 text-white',
  POST: 'bg-blue-600 text-white',
  PATCH: 'bg-amber-500 text-neutral-950',
  PUT: 'bg-amber-600 text-white',
  DELETE: 'bg-red-600 text-white',
};

const SAFE_PUBLIC_GET_PREFIXES = [
  '/api/gyms',
  '/api/bookings/track',
  '/api/openapi.json',
];

function isSafePublicGet(method: string, path: string, requiresAuth: boolean): boolean {
  if (method !== 'GET' || requiresAuth) return false;
  if (path.includes('{')) return false;
  return SAFE_PUBLIC_GET_PREFIXES.some((p) => path === p || path.startsWith(`${p}?`));
}

export default function ApiDocsPage() {
  const { t } = useLanguage();
  const [spec, setSpec] = useState<OpenApiSpec | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tryResults, setTryResults] = useState<
    Record<string, { loading: boolean; status?: number; body?: string; error?: string }>
  >({});

  useEffect(() => {
    let active = true;
    async function loadSpec() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/openapi.json');
        if (!res.ok) throw new Error(`Failed to load OpenAPI spec (${res.status})`);
        const data = (await res.json()) as OpenApiSpec;
        if (active) setSpec(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load API specification.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSpec();
    return () => {
      active = false;
    };
  }, []);

  const endpoints = useMemo<EndpointItem[]>(() => {
    if (!spec?.paths) return [];
    const list: EndpointItem[] = [];
    for (const [path, methods] of Object.entries(spec.paths)) {
      for (const [rawMethod, operation] of Object.entries(methods)) {
        const method = rawMethod.toUpperCase();
        if (!['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) continue;
        const tag = operation.tags?.[0] || 'General';
        const requiresAuth = Boolean(operation.security && operation.security.length > 0);
        list.push({
          id: `${method}-${path}`,
          method,
          path,
          tag,
          operation,
          requiresAuth,
        });
      }
    }
    return list;
  }, [spec]);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ep of endpoints) {
      counts.set(ep.tag, (counts.get(ep.tag) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [endpoints]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return endpoints.filter((ep) => {
      if (selectedTag !== 'ALL' && ep.tag !== selectedTag) return false;
      if (!q) return true;
      return (
        ep.path.toLowerCase().includes(q) ||
        ep.method.toLowerCase().includes(q) ||
        (ep.operation.summary || '').toLowerCase().includes(q) ||
        ep.tag.toLowerCase().includes(q)
      );
    });
  }, [endpoints, selectedTag, search]);

  function buildCurl(ep: EndpointItem): string {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://nakhonfit.vercel.app';
    const path = ep.path.replace('{id}', '<id>').replace('{reviewId}', '<reviewId>');
    const lines = [`curl -X ${ep.method} "${origin}${path}"`];
    if (ep.requiresAuth) {
      lines.push('  -H "Cookie: authjs.session-token=<session_token>"');
    }
    if (['POST', 'PATCH', 'PUT'].includes(ep.method)) {
      lines.push('  -H "Content-Type: application/json"');
      const jsonContent = ep.operation.requestBody?.content?.['application/json'];
      if (jsonContent?.example) {
        lines.push(`  -d '${JSON.stringify(jsonContent.example)}'`);
      } else {
        lines.push(`  -d '{}'`);
      }
    }
    return lines.join(' \\\n');
  }

  async function copyCurl(ep: EndpointItem) {
    try {
      await navigator.clipboard.writeText(buildCurl(ep));
      setCopiedId(ep.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function tryGet(ep: EndpointItem) {
    setTryResults((prev) => ({ ...prev, [ep.id]: { loading: true } }));
    try {
      const target = ep.path === '/api/bookings/track' ? `${ep.path}?code=NF-100101` : ep.path;
      const res = await fetch(target);
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // leave plain text
      }
      setTryResults((prev) => ({
        ...prev,
        [ep.id]: {
          loading: false,
          status: res.status,
          body: formatted.slice(0, 6000),
        },
      }));
    } catch (err) {
      setTryResults((prev) => ({
        ...prev,
        [ep.id]: {
          loading: false,
          error: err instanceof Error ? err.message : 'Request failed',
        },
      }));
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <section className="rounded-3xl border border-neutral-900 bg-neutral-950 p-7 text-white sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/20 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-red-400">
              <Code2 className="h-3.5 w-3.5" />
              OpenAPI {spec?.openapi || '3.0.3'}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {spec?.info?.title || t.apiDocs.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-400">
              {spec?.info?.description || t.apiDocs.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 font-mono text-xs font-bold text-neutral-200">
              v{spec?.info?.version || '2.0.0'}
            </span>
            <span className="rounded-full border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-xs font-bold text-neutral-200">
              {endpoints.length} {t.apiDocs.endpoints}
            </span>
            <a
              href="/api/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700"
            >
              openapi.json
            </a>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-neutral-200 bg-white lg:col-span-3" />
          <div className="space-y-3 lg:col-span-9">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl border border-neutral-200 bg-white"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Could not load OpenAPI specification</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Tag Sidebar */}
          <aside className="rounded-2xl border border-neutral-200 bg-white p-4 lg:sticky lg:top-20 lg:col-span-3">
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter endpoints..."
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>

            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Tags
            </p>
            <nav className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
              <button
                type="button"
                onClick={() => setSelectedTag('ALL')}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  selectedTag === 'ALL'
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>All Endpoints</span>
                <span className="font-mono text-[10px] opacity-70">{endpoints.length}</span>
              </button>
              {tags.map(([tag, count]) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    selectedTag === tag
                      ? 'bg-red-600 text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span>{tag}</span>
                  <span className="font-mono text-[10px] opacity-70">{count}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Endpoint Cards */}
          <div className="space-y-3 lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center text-sm text-neutral-500">
                No endpoints match your filter.
              </div>
            ) : (
              filtered.map((ep) => {
                const isOpen = Boolean(expanded[ep.id]);
                const canTry = isSafePublicGet(ep.method, ep.path, ep.requiresAuth);
                const tryState = tryResults[ep.id];

                return (
                  <article
                    key={ep.id}
                    className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-colors hover:border-neutral-300"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((prev) => ({ ...prev, [ep.id]: !prev[ep.id] }))
                      }
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex min-w-16 items-center justify-center rounded-lg px-2.5 py-1 font-mono text-[11px] font-extrabold ${
                            METHOD_COLORS[ep.method] || 'bg-neutral-800 text-white'
                          }`}
                        >
                          {ep.method}
                        </span>
                        <code className="truncate font-mono text-sm font-bold text-neutral-950">
                          {ep.path}
                        </code>
                        <span className="hidden text-xs text-neutral-500 sm:inline">
                          {ep.operation.summary}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {ep.requiresAuth ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            <Lock className="h-3 w-3" />
                            {t.apiDocs.authLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            <Globe className="h-3 w-3" />
                            {t.apiDocs.publicLabel}
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-neutral-500" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-neutral-500" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="space-y-5 border-t border-neutral-100 bg-neutral-50/70 p-5">
                        {ep.operation.description && (
                          <p className="text-sm text-neutral-700">{ep.operation.description}</p>
                        )}

                        {/* Parameters */}
                        {ep.operation.parameters && ep.operation.parameters.length > 0 && (
                          <div>
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              Parameters
                            </h3>
                            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                              <table className="w-full text-left text-xs">
                                <thead className="border-b border-neutral-100 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500">
                                  <tr>
                                    <th className="px-3.5 py-2">Name</th>
                                    <th className="px-3.5 py-2">In</th>
                                    <th className="px-3.5 py-2">Required</th>
                                    <th className="px-3.5 py-2">Description</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                  {ep.operation.parameters.map((param) => (
                                    <tr key={`${param.in}-${param.name}`}>
                                      <td className="px-3.5 py-2 font-mono font-bold text-neutral-950">
                                        {param.name}
                                      </td>
                                      <td className="px-3.5 py-2 font-mono text-neutral-500">
                                        {param.in}
                                      </td>
                                      <td className="px-3.5 py-2">
                                        {param.required ? (
                                          <span className="font-bold text-red-600">yes</span>
                                        ) : (
                                          <span className="text-neutral-400">no</span>
                                        )}
                                      </td>
                                      <td className="px-3.5 py-2 text-neutral-600">
                                        {param.description || '—'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Request Body Schema */}
                        {ep.operation.requestBody?.content?.['application/json'] && (
                          <div>
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              Request Body (application/json)
                            </h3>
                            <pre className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-950 p-4 font-mono text-xs text-neutral-100">
                              {JSON.stringify(
                                ep.operation.requestBody.content['application/json'].example ||
                                  ep.operation.requestBody.content['application/json'].schema,
                                null,
                                2
                              )}
                            </pre>
                          </div>
                        )}

                        {/* Responses */}
                        {ep.operation.responses && (
                          <div>
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              Responses
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(ep.operation.responses).map(([code, resp]) => (
                                <span
                                  key={code}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                                    code.startsWith('2')
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                      : 'border-neutral-200 bg-white text-neutral-700'
                                  }`}
                                >
                                  <span className="font-mono font-bold">{code}</span>
                                  <span>{resp.description}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* cURL Snippet */}
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              cURL Example
                            </h3>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => copyCurl(ep)}
                                className="inline-flex items-center gap-1 rounded-full border border-neutral-300 bg-white px-3 py-1 text-[11px] font-bold text-neutral-800 hover:border-neutral-950"
                              >
                                {copiedId === ep.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-600" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Copy cURL
                                  </>
                                )}
                              </button>
                              {canTry && (
                                <button
                                  type="button"
                                  onClick={() => tryGet(ep)}
                                  disabled={tryState?.loading}
                                  className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-600 disabled:opacity-60"
                                >
                                  {tryState?.loading ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Play className="h-3 w-3" />
                                  )}
                                  Try GET
                                </button>
                              )}
                            </div>
                          </div>
                          <pre className="overflow-x-auto rounded-xl bg-neutral-950 p-4 font-mono text-xs leading-relaxed text-neutral-200">
                            {buildCurl(ep)}
                          </pre>
                        </div>

                        {/* Live Try GET Result */}
                        {tryState && !tryState.loading && (
                          <div>
                            <div className="mb-1.5 flex items-center gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                                Live Response
                              </span>
                              {tryState.status && (
                                <span
                                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                    tryState.status < 300
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-red-600 text-white'
                                  }`}
                                >
                                  HTTP {tryState.status}
                                </span>
                              )}
                            </div>
                            <pre className="max-h-72 overflow-auto rounded-xl border border-neutral-200 bg-white p-4 font-mono text-xs text-neutral-900">
                              {tryState.error || tryState.body}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}

            {/* Component Schemas */}
            {spec?.components?.schemas && Object.keys(spec.components.schemas).length > 0 && (
              <section className="mt-10 rounded-2xl border border-neutral-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-neutral-950">
                  Component Schemas
                </h2>
                <div className="space-y-2">
                  {Object.entries(spec.components.schemas).map(([name, schema]) => {
                    const key = `schema-${name}`;
                    const open = Boolean(expanded[key]);
                    return (
                      <div key={name} className="overflow-hidden rounded-xl border border-neutral-200">
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-neutral-50"
                        >
                          <span className="font-mono text-xs font-bold text-neutral-950">
                            {name}
                          </span>
                          {open ? (
                            <ChevronDown className="h-4 w-4 text-neutral-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-neutral-500" />
                          )}
                        </button>
                        {open && (
                          <pre className="overflow-x-auto border-t border-neutral-100 bg-neutral-950 p-4 font-mono text-xs text-neutral-200">
                            {JSON.stringify(schema, null, 2)}
                          </pre>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
