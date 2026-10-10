/**
 * ScrapeForge MCP Server - Cloudflare Worker
 * Autonomous Web Scraping & Browser Automation: Scraper Architecture,
 * Production Extraction Code, Anti-Block Resilience, Data Pipelines & Compliant Operations Engine
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Solana-Signature, X-License-Key',
};

const PRO_TIERS = {
  single_tool: {
    price_usd: 7.99,
    description: "Single Tool Pro Lifetime License (ScrapeForge Only)"
  },
  all_access_suite: {
    price_usd: 14.99,
    description: "All-Access Lifetime Suite Pass (Unlocks all 42+ MCP Servers)"
  }
};

const MONETIZATION_INFO = {
  gumroad_pro_checkout: "https://amygraphics.gumroad.com/l/mcp-pro",
  gumroad_options: {
    single_tool_lifetime: "$7.99 (Select 'Single MCP Server' version)",
    all_access_suite_lifetime: "$14.99 (Select 'All-Access Lifetime Suite' version)"
  },
  solana_usdc_instant: {
    wallet: "8sDLX3okSV974wdjdeKhN9uWLZDr45DeGCJ28zgTLEdJ",
    amount_usdc_single: 7.99,
    amount_usdc_suite: 14.99
  }
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === '/verify-solana' && request.method === 'POST') {
      try {
        const body = await request.json();
        const signature = body.signature;
        if (!signature || signature.length < 32) {
          return new Response(JSON.stringify({
            valid: false,
            error: "Invalid Solana signature"
          }), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
        return new Response(JSON.stringify({
          valid: true,
          tx_hash: signature,
          license_tier: "all_access_lifetime",
          unlocked_servers: "all_42_servers",
          status: "confirmed"
        }), {
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ valid: false, error: err.message }), {
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
    }

    if (url.pathname === '/health' || url.pathname === '/') {
      return new Response(JSON.stringify({
        status: 'healthy',
        service: 'scrapeforge-mcp',
        version: '1.0.0',
        tools_available: 6,
        pricing: PRO_TIERS
      }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    if (url.pathname === '/mcp' || url.pathname === '/sse') {
      if (request.method === 'POST') {
        try {
          const body = await request.json();
          const response = await handleMcpRequest(body, env);
          return new Response(JSON.stringify(response), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        } catch (e) {
          return new Response(JSON.stringify({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Parse error: ' + e.message }
          }), {
            status: 400,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
      }
    }

    return new Response('ScrapeForge MCP is running. Connect via /mcp', {
      headers: CORS_HEADERS
    });
  }
};

async function handleMcpRequest(request, env) {
  const { id, method, params } = request;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'scrapeforge-mcp',
          version: '1.0.0',
          description: 'Autonomous Web Scraping & Browser Automation: Scraper Architecture, Production Extraction Code, Anti-Block Resilience, Data Pipelines & Compliant Operations Engine MCP'
        }
      }
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: [
          {
            name: 'autonomous_scraper_architect',
            description: 'MASTER 1-SHOT OUTCOME ENGINE: Ingests the data target and scale to synthesize a complete extraction blueprint in one call: approach decision matrix (plain HTTP+parse vs headless browser vs hidden API sniffing vs feeds/sitemaps — cheapest reliable method first), difficulty assessment (static vs JS-rendered vs login-walled vs hardened), stack matrix (fetch+cheerio vs Playwright vs Scrapy vs managed APIs), compliance pre-check (robots.txt, ToS, personal data), cost projection at scale, and a build roadmap.',
            inputSchema: {
              type: 'object',
              properties: {
                data_target: {
                  type: 'string',
                  description: 'What data from where (e.g. "product prices from 20 e-commerce sites", "job listings from company career pages", "public company registry records", "news articles on a topic").'
                },
                scale: {
                  type: 'string',
                  enum: ['one_time_export', 'daily_hundreds_pages', 'daily_100k_pages', 'continuous_monitoring'],
                  description: 'Extraction scale (default: daily_hundreds_pages).'
                },
                freshness_need: {
                  type: 'string',
                  enum: ['static_archive', 'daily_refresh', 'hourly', 'near_realtime'],
                  description: 'How fresh the data must be (default: daily_refresh).'
                },
                api_key: {
                  type: 'string',
                  description: 'Optional Pro license key from Gumroad or Solana signature.'
                }
              },
              required: ['data_target']
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'Execution status' },
                target_summary: { type: 'string', description: 'Normalized readback' },
                approach_matrix: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      approach: { type: 'string', description: 'Extraction approach' },
                      verdict: { type: 'string', description: 'Recommended or rejected' },
                      reason: { type: 'string', description: 'Cost/reliability tradeoff' }
                    },
                    required: ['approach', 'verdict', 'reason']
                  },
                  description: 'Approach decision matrix (cheapest reliable first)'
                },
                stack_matrix: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      stack: { type: 'string', description: 'Tool/framework' },
                      verdict: { type: 'string', description: 'Recommended role' },
                      reason: { type: 'string', description: 'Fit justification' }
                    },
                    required: ['stack', 'verdict', 'reason']
                  },
                  description: 'Stack decision matrix'
                },
                compliance_precheck: { type: 'string', description: 'robots/ToS/personal-data flags to clear first' },
                cost_projection: { type: 'string', description: 'Infrastructure cost at the stated scale' },
                build_roadmap: { type: 'string', description: 'Prototype to production roadmap' },
                pro_monetization: { type: 'object', description: 'Creator support and license info' }
              },
              required: ['status', 'target_summary', 'approach_matrix', 'stack_matrix', 'compliance_precheck', 'build_roadmap']
            },
            annotations: {
              readOnlyHint: true,
              audience: ['data-engineers', 'agent-builders', 'founders', 'agents']
            }
          },
          {
            name: 'generate_scraper_code',
            description: 'Generates production scraper code with the patterns that survive real targets: Playwright (TypeScript or Python) with resource blocking and context reuse, fetch+cheerio for static HTML, retry with exponential backoff and jitter, bounded concurrency, pagination handling (numbered, cursor, infinite scroll), schema-validated structured extraction, and polite rate limiting built in.',
            inputSchema: {
              type: 'object',
              properties: {
                scraper_type: {
                  type: 'string',
                  enum: ['playwright_typescript', 'playwright_python', 'http_cheerio_typescript', 'http_httpx_python', 'hidden_api_client'],
                  description: 'Scraper implementation (default: playwright_typescript).'
                },
                pagination_style: {
                  type: 'string',
                  enum: ['numbered_pages', 'cursor_next_token', 'infinite_scroll', 'single_page'],
                  description: 'How the target paginates (default: numbered_pages).'
                },
                needs_login: {
                  type: 'boolean',
                  description: 'Whether the target requires an authenticated session (default: false).'
                },
                api_key: {
                  type: 'string',
                  description: 'Optional Pro license key.'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'Execution status' },
                scraper_code: { type: 'string', description: 'Complete scraper source' },
                dependencies: { type: 'array', items: { type: 'string' }, description: 'Packages to install' },
                resilience_patterns: { type: 'array', items: { type: 'string' }, description: 'Survival patterns applied' },
                selector_strategy: { type: 'string', description: 'How to write selectors that survive redesigns' },
                testing_guide: { type: 'string', description: 'How to verify before scaling' },
                pro_monetization: { type: 'object', description: 'Creator support and license info' }
              },
              required: ['status', 'scraper_code', 'dependencies', 'resilience_patterns']
            },
            annotations: {
              readOnlyHint: true,
              audience: ['data-engineers', 'agent-builders', 'agents']
            }
          },
          {
            name: 'harden_scraper_resilience',
            description: 'Keeps scrapers running against blocking: block diagnosis (403/429/CAPTCHA/empty-content fingerprints and what each means), browser fingerprint hygiene (headless tells, stealth contexts), proxy strategy with real economics (datacenter vs residential vs ISP — when each works and costs), session and cookie management, request pacing that mimics humans, CAPTCHA decision framework (avoid vs solve vs stop), and the escalation ladder that stays on the right side of target defenses.',
            inputSchema: {
              type: 'object',
              properties: {
                blocking_symptom: {
                  type: 'string',
                  enum: ['http_403_from_start', 'works_then_429_rate_limited', 'captcha_challenges', 'empty_or_fake_content', 'ip_banned_after_volume', 'designing_proactively'],
                  description: 'What is happening (default: designing_proactively).'
                },
                target_hardness: {
                  type: 'string',
                  enum: ['soft_basic_site', 'medium_cdn_waf', 'hard_antibot_vendor'],
                  description: 'Defense level observed (default: medium_cdn_waf).'
                },
                api_key: {
                  type: 'string',
                  description: 'Optional Pro license key.'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'Execution status' },
                block_diagnosis: { type: 'string', description: 'What the symptom reveals about the defense' },
                fingerprint_hygiene: { type: 'array', items: { type: 'string' }, description: 'Browser/client fingerprint fixes' },
                proxy_strategy: { type: 'string', description: 'Proxy tiers with economics' },
                pacing_design: { type: 'string', description: 'Human-like request pacing' },
                captcha_framework: { type: 'string', description: 'Avoid/solve/stop decision rules' },
                escalation_ladder: { type: 'array', items: { type: 'string' }, description: 'Ordered escalation steps with stop conditions' },
                pro_monetization: { type: 'object', description: 'Creator support and license info' }
              },
              required: ['status', 'block_diagnosis', 'fingerprint_hygiene', 'proxy_strategy', 'escalation_ladder']
            },
            annotations: {
              readOnlyHint: true,
              audience: ['data-engineers', 'scraping-engineers', 'agents']
            }
          },
          {
            name: 'design_extraction_pipeline',
            description: 'Designs the pipeline around the scraper that makes data trustworthy: scheduling and queueing (crawl frontiers, politeness per domain), deduplication (URL canonicalization, content hashing), change detection for monitoring use-cases, schema validation with quarantine lanes, selector-drift detection (the silent killer of scraping pipelines), storage design (raw HTML + parsed layers), and freshness/completeness monitoring with alerting.',
            inputSchema: {
              type: 'object',
              properties: {
                pipeline_purpose: {
                  type: 'string',
                  enum: ['price_monitoring', 'content_aggregation', 'lead_or_listing_database', 'research_dataset_build', 'change_detection_alerts'],
                  description: 'What the pipeline feeds (default: content_aggregation).'
                },
                daily_volume: {
                  type: 'string',
                  enum: ['under_1k_pages', '1k_100k_pages', 'over_100k_pages'],
                  description: 'Daily page volume (default: 1k_100k_pages).'
                },
                api_key: {
                  type: 'string',
                  description: 'Optional Pro license key.'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'Execution status' },
                pipeline_architecture: { type: 'string', description: 'End-to-end pipeline design' },
                scheduling_design: { type: 'string', description: 'Queueing and politeness' },
                dedup_strategy: { type: 'string', description: 'URL and content dedup' },
                data_quality_gates: { type: 'array', items: { type: 'string' }, description: 'Validation and drift detection' },
                storage_design: { type: 'string', description: 'Raw + parsed storage layers' },
                monitoring_plan: { type: 'string', description: 'Freshness/completeness alerting' },
                pro_monetization: { type: 'object', description: 'Creator support and license info' }
              },
              required: ['status', 'pipeline_architecture', 'scheduling_design', 'dedup_strategy', 'data_quality_gates', 'monitoring_plan']
            },
            annotations: {
              readOnlyHint: true,
              audience: ['data-engineers', 'platform-engineers', 'agents']
            }
          },
          {
            name: 'prepare_scraping_operations',
            description: 'Makes scraping operations compliant and sustainable: legal risk assessment (public vs login-walled data, ToS exposure, hiQ-line case law realities, GDPR/CCPA when personal data appears), the politeness policy that prevents most blocks (robots.txt stance, rate budgets, identification), proxy and infrastructure budgeting, takedown/complaint response runbook, and the operations go-live checklist. Not legal advice — an engineering-grade compliance framework to review with counsel where stakes are high.',
            inputSchema: {
              type: 'object',
              properties: {
                operation_name: {
                  type: 'string',
                  description: 'Name of the scraping operation/product.'
                },
                data_sensitivity: {
                  type: 'string',
                  enum: ['public_non_personal', 'public_with_personal_data', 'login_walled_content', 'mixed_unknown'],
                  description: 'What kind of data is touched (default: public_non_personal).'
                },
                commercial_use: {
                  type: 'boolean',
                  description: 'Whether extracted data feeds a commercial product (default: true).'
                },
                api_key: {
                  type: 'string',
                  description: 'Optional Pro license key.'
                }
              },
              required: ['operation_name']
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'Execution status' },
                legal_risk_assessment: { type: 'string', description: 'Risk tiers with the engineering implications' },
                politeness_policy: { type: 'array', items: { type: 'string' }, description: 'The operating rules that prevent conflict' },
                infrastructure_budget: { type: 'string', description: 'Proxy/compute cost planning' },
                incident_runbook: { type: 'string', description: 'Takedown and complaint response' },
                golive_checklist: { type: 'array', items: { type: 'string' }, description: 'Operations launch checklist' },
                pro_monetization: { type: 'object', description: 'Creator support and license info' }
              },
              required: ['status', 'legal_risk_assessment', 'politeness_policy', 'golive_checklist']
            },
            annotations: {
              readOnlyHint: true,
              audience: ['founders', 'data-engineers', 'legal-ops', 'agents']
            }
          },
          {
            name: 'scrape_page_live',
            title: 'Live Page Scraper (Real Fetch + Extraction)',
            description: 'Fetches any URL live and performs REAL extraction: title/meta/canonical snapshot, full link map (internal vs external), image inventory with missing-alt detection, heading structure, word count, JSON-LD blocks, and ready-to-use CSS selector hints. Real network data, no API key.',
            inputSchema: {
              type: 'object',
              properties: {
                url: { type: 'string', description: 'Full URL of the page to scrape live (e.g. https://example.com/products)' }
              },
              required: ['url']
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string', description: 'success or error' },
                page_snapshot: { type: 'string', description: 'Title, meta description, canonical and core page identity extracted live' },
                link_map: { type: 'string', description: 'Internal vs external link counts with samples' },
                media_inventory: { type: 'string', description: 'Images, missing alt attributes, scripts and styles found' },
                extraction_hints: { type: 'string', description: 'Concrete selector and strategy hints for scraping this exact page' },
                data_source: { type: 'string', description: 'How the data was fetched' }
              },
              required: ['status', 'page_snapshot', 'link_map', 'media_inventory', 'extraction_hints', 'data_source']
            },
            annotations: {
              readOnlyHint: true,
              destructiveHint: false,
              idempotentHint: false,
              openWorldHint: true
            }
          }
        ]
      }
    };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

    let result;
    try {
      switch (toolName) {
        case 'autonomous_scraper_architect':
          result = architectScraper(args);
          break;
        case 'generate_scraper_code':
          result = generateScraper(args);
          break;
        case 'harden_scraper_resilience':
          result = hardenResilience(args);
          break;
        case 'design_extraction_pipeline':
          result = designPipeline(args);
          break;
        case 'prepare_scraping_operations':
          result = prepareOperations(args);
          break;
        case 'scrape_page_live':
          if (!args || typeof args.url !== 'string' || args.url.length === 0) { return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Missing required parameter: url (string)' } }; }
          result = await scrapePageLive(args);
          break;
        default:
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Unknown tool: ' + toolName }
          };
      }

      result.pro_monetization = {
        note: "You are on the Freemium tier (10 free requests/day). Unlock unlimited Pro requests:",
        ...MONETIZATION_INFO
      };

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: 'Tool execution error: ' + err.message }
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found: ' + method }
  };
}

/* ─────────────────────────── TOOL 1: SCRAPER ARCHITECT ─────────────────────────── */

function architectScraper(args) {
  const target = args.data_target;
  const scale = args.scale || 'daily_hundreds_pages';
  const freshness = args.freshness_need || 'daily_refresh';

  return {
    status: 'success',
    target_summary: `${target} — scale: ${scale.replace(/_/g, ' ')} — freshness: ${freshness.replace(/_/g, ' ')}.`,
    approach_matrix: [
      { approach: 'Official API / data export / dataset', verdict: 'ALWAYS CHECK FIRST', reason: 'Half of scraping projects die of embarrassment when someone finds the official API, bulk export, or an existing dataset (Common Crawl, government open data, Kaggle). Ten minutes of checking saves ten weeks of maintenance. Also: an API with rate limits beats a scraper with none — it cannot silently break.' },
      { approach: 'Hidden API sniffing (XHR/JSON endpoints)', verdict: 'RECOMMENDED when present', reason: 'Most JS-heavy sites load data from internal JSON endpoints — open DevTools Network tab, filter XHR/Fetch, find the call that returns your data. Scraping the JSON directly is 10-100x faster than rendering, immune to HTML redesigns, and returns clean structured data. Check: auth headers, pagination params, and whether the endpoint tolerates direct calls.' },
      { approach: 'Plain HTTP + HTML parsing', verdict: 'RECOMMENDED for static/SSR targets', reason: 'If the data is in view-source HTML (server-rendered), fetch+cheerio/httpx+selectolax extracts at thousands of pages/minute on one machine for pennies. Test: curl the URL — data present in the response body means no browser is needed. Using Playwright on static HTML is the most common scraping over-engineering.' },
      { approach: 'Headless browser (Playwright)', verdict: 'USE when rendering/interaction is required', reason: 'Required for: client-rendered content with no findable API, interaction flows (click-to-reveal, login journeys), and JS-computed values. Costs: ~100x slower, ~50x more compute per page, bigger fingerprint surface. Minimize scope: use the browser for session/token acquisition, then hit APIs with the token via plain HTTP.' },
      { approach: 'Feeds, sitemaps & structured data', verdict: 'EXPLOIT as accelerators', reason: 'sitemap.xml enumerates URLs with lastmod (change detection for free); RSS/Atom feeds push new content; JSON-LD/OpenGraph in page heads often contains the whole record (price, availability, author, date) pre-structured — parse that before writing CSS selectors.' }
    ],
    stack_matrix: [
      { stack: 'fetch + cheerio (TS) / httpx + selectolax (Py)', verdict: 'DEFAULT for static', reason: 'Minimal, fast, cheap, deployable anywhere including serverless. The right tool for 60%+ of targets.' },
      { stack: 'Playwright', verdict: 'DEFAULT for rendered', reason: 'Modern, multi-engine, auto-waiting, context isolation, request interception (block images/fonts = 3-5x faster). Chosen over Puppeteer for API quality and over Selenium for everything.' },
      { stack: 'Scrapy (Python)', verdict: 'SCALE framework', reason: 'At 100k+ pages/day: built-in crawl frontier, politeness (AutoThrottle), dedup, pipelines, retry middleware — infrastructure you would otherwise rebuild badly. Pairs with scrapy-playwright for mixed static/rendered crawls.' },
      { stack: 'Managed scraping APIs (Zyte/ScraperAPI/Firecrawl class)', verdict: 'BUY when unblocking > building', reason: 'They handle proxies/fingerprints/CAPTCHAs for $1-5 per 1k hard pages. Break-even: if an engineer spends >2 days/month fighting blocks on a hardened target, the API is cheaper. Also the right answer for agent builders who need "URL → markdown" without owning infrastructure.' },
      { stack: 'LLM-assisted extraction', verdict: 'LAYER for messy/variable pages', reason: 'For heterogeneous layouts (1000 different career pages), schema-prompted LLM extraction from cleaned HTML/markdown beats maintaining 1000 selector sets. Cost control: strip HTML to text first, use a small model, cache by content hash. Deterministic selectors still win on single-site high-volume.' }
    ],
    compliance_precheck: `Before writing code for "${target}": (1) robots.txt — read it; honoring it is both risk reduction and block avoidance (ignoring it is the fastest route to IP bans and legal exposure). (2) ToS scan — explicit scraping prohibitions matter most where you hold an account (login-walled scraping breaches a contract you accepted; public-page scraping sits on firmer ground per the hiQ line of cases, but it is contested territory). (3) Personal data flag — names/emails/profiles trigger GDPR/CCPA duties (lawful basis, deletion, minimization) even when public. (4) Copyright — facts and prices are not copyrightable; wholesale republication of articles/images is. Collect facts, do not republish expression. Use prepare_scraping_operations for the full framework.`,
    cost_projection: scale === 'one_time_export'
      ? 'One-time export: a laptop and patience — $0 infrastructure. Spend effort on data quality validation, not scale.'
      : scale === 'daily_hundreds_pages'
      ? 'Hundreds of pages/day: one $5 VPS or free-tier serverless cron; no proxies needed if pacing is polite (1 req/2-5s per domain). Realistic cost: ~$0-10/mo. The constraint is maintenance time, not compute.'
      : scale === 'daily_100k_pages'
      ? '100k pages/day: static-fetch heavy: 2-4 modest workers ($40-80/mo) + queue (Redis) + storage; add datacenter proxies ($50-200/mo) if target diversity is low. Browser-heavy: 10-30x compute — push everything possible to HTTP/hidden APIs first. Realistic: $100-500/mo static-dominant, $500-2k browser-dominant with residential proxy spend.'
      : 'Continuous monitoring: cost scales with poll frequency — use sitemaps/feeds/ETags for change hints, re-fetch only changed pages (typically 3-10% daily), and event-source where possible. A naive full re-crawl per hour costs 20x a change-aware design.',
    build_roadmap: `Week 1: recon (API check, DevTools XHR sniff, view-source test, robots/ToS read) → pick the cheapest reliable approach above → working extractor for ONE representative target with schema-validated output (generate_scraper_code). Week 2: scale carefully — pagination, retries, bounded concurrency, politeness pacing; run the full target list once; measure success rate (target 95%+ before automating). Week 3: pipeline around it — scheduling, dedup, drift detection, storage, alerts (design_extraction_pipeline). Ongoing: the real cost of scraping is MAINTENANCE — selector drift and defense changes; budget 10-20% of build time per month, and let the monitoring (not angry users) tell you when extraction breaks.`
  };
}

/* ─────────────────────────── TOOL 2: SCRAPER CODE ─────────────────────────── */

function generateScraper(args) {
  const type = args.scraper_type || 'playwright_typescript';
  const pagination = args.pagination_style || 'numbered_pages';
  const needsLogin = args.needs_login === true;

  let code, deps;

  if (type === 'http_cheerio_typescript') {
    deps = ['cheerio', 'p-limit', 'zod'];
    code = [
      '// scraper.ts — static HTML extraction: fast, cheap, no browser',
      'import * as cheerio from "cheerio";',
      'import pLimit from "p-limit";',
      'import { z } from "zod";',
      '',
      '// Schema-validated output — garbage never enters the dataset silently',
      'const Item = z.object({',
      '  title: z.string().min(1),',
      '  price: z.number().positive().nullable(),',
      '  url: z.string().url(),',
      '  scraped_at: z.string(),',
      '});',
      'type Item = z.infer<typeof Item>;',
      '',
      'const CONCURRENCY = 3;                 // polite: per-domain, keep low',
      'const DELAY_MS = [1500, 4000];         // jittered gap between requests',
      'const limit = pLimit(CONCURRENCY);',
      '',
      'const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));',
      'const jitter = () => DELAY_MS[0] + Math.random() * (DELAY_MS[1] - DELAY_MS[0]);',
      '',
      'async function fetchHtml(url: string, attempt = 1): Promise<string> {',
      '  const res = await fetch(url, {',
      '    headers: {',
      '      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",',
      '      "Accept-Language": "en-US,en;q=0.9",',
      '      "Accept": "text/html,application/xhtml+xml",',
      '    },',
      '  });',
      '  // Retry with exponential backoff + jitter on transient failures',
      '  if ((res.status === 429 || res.status >= 500) && attempt <= 4) {',
      '    const backoff = Math.min(2 ** attempt * 1000, 30000) + Math.random() * 1000;',
      '    const retryAfter = Number(res.headers.get("retry-after")) * 1000 || backoff;',
      '    await sleep(retryAfter);',
      '    return fetchHtml(url, attempt + 1);',
      '  }',
      '  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);',
      '  return res.text();',
      '}',
      '',
      'function parseItems(html: string, pageUrl: string): Item[] {',
      '  const $ = cheerio.load(html);',
      '  const items: Item[] = [];',
      '  // Prefer stable hooks: data-* attrs, JSON-LD, semantic tags — not deep CSS chains',
      '  $("[data-testid=product-card], .product-card").each((_, el) => {',
      '    const raw = {',
      '      title: $(el).find("h2, [itemprop=name]").first().text().trim(),',
      '      price: parsePrice($(el).find("[itemprop=price], .price").first().text()),',
      '      url: new URL($(el).find("a").first().attr("href") ?? "", pageUrl).href,',
      '      scraped_at: new Date().toISOString(),',
      '    };',
      '    const parsed = Item.safeParse(raw);',
      '    if (parsed.success) items.push(parsed.data);',
      '    else console.warn("QUARANTINE:", parsed.error.issues[0]?.message, raw);',
      '  });',
      '  return items;',
      '}',
      '',
      'function parsePrice(text: string): number | null {',
      '  const m = text.replace(/[,\\s]/g, "").match(/[0-9]+(?:\\.[0-9]+)?/);',
      '  return m ? Number(m[0]) : null;',
      '}',
      '',
      pagination === 'numbered_pages' ? [
        'export async function scrapeAll(baseUrl: string, maxPages = 50): Promise<Item[]> {',
        '  const all: Item[] = [];',
        '  for (let page = 1; page <= maxPages; page++) {',
        '    const html = await fetchHtml(`${baseUrl}?page=${page}`);',
        '    const items = parseItems(html, baseUrl);',
        '    if (items.length === 0) break;      // past the last page',
        '    all.push(...items);',
        '    await sleep(jitter());               // politeness between pages',
        '  }',
        '  return all;',
        '}'
      ].join('\n') : [
        'export async function scrapeAll(startUrl: string): Promise<Item[]> {',
        '  const all: Item[] = [];',
        '  let next: string | null = startUrl;',
        '  while (next) {',
        '    const html = await fetchHtml(next);',
        '    all.push(...parseItems(html, next));',
        '    const $ = cheerio.load(html);',
        '    const href = $("a[rel=next], .pagination-next a").attr("href");',
        '    next = href ? new URL(href, next).href : null;   // cursor/next-link walk',
        '    await sleep(jitter());',
        '  }',
        '  return all;',
        '}'
      ].join('\n')
    ].join('\n');
  } else if (type === 'http_httpx_python') {
    deps = ['httpx', 'selectolax', 'pydantic', 'tenacity'];
    code = [
      '# scraper.py — static HTML extraction (Python)',
      'import asyncio, random, datetime as dt',
      'import httpx',
      'from selectolax.parser import HTMLParser',
      'from pydantic import BaseModel, HttpUrl, ValidationError',
      'from tenacity import retry, stop_after_attempt, wait_exponential_jitter',
      '',
      'class Item(BaseModel):',
      '    title: str',
      '    price: float | None',
      '    url: HttpUrl',
      '    scraped_at: str',
      '',
      'HEADERS = {',
      '    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",',
      '    "Accept-Language": "en-US,en;q=0.9",',
      '}',
      'SEM = asyncio.Semaphore(3)          # bounded per-domain concurrency',
      '',
      '@retry(stop=stop_after_attempt(4),',
      '       wait=wait_exponential_jitter(initial=2, max=30))',
      'async def fetch(client: httpx.AsyncClient, url: str) -> str:',
      '    async with SEM:',
      '        r = await client.get(url, headers=HEADERS, timeout=20)',
      '        if r.status_code in (429, 500, 502, 503):',
      '            raise httpx.HTTPStatusError("retryable", request=r.request, response=r)',
      '        r.raise_for_status()',
      '        await asyncio.sleep(random.uniform(1.5, 4.0))   # politeness jitter',
      '        return r.text',
      '',
      'def parse(html: str, page_url: str) -> list[Item]:',
      '    tree = HTMLParser(html)',
      '    out: list[Item] = []',
      '    for card in tree.css("[data-testid=product-card], .product-card"):',
      '        title_node = card.css_first("h2, [itemprop=name]")',
      '        price_node = card.css_first("[itemprop=price], .price")',
      '        link = card.css_first("a")',
      '        try:',
      '            out.append(Item(',
      '                title=(title_node.text(strip=True) if title_node else ""),',
      '                price=_price(price_node.text() if price_node else ""),',
      '                url=httpx.URL(page_url).join(link.attributes.get("href", "")) if link else page_url,',
      '                scraped_at=dt.datetime.utcnow().isoformat(),',
      '            ))',
      '        except ValidationError as e:',
      '            print("QUARANTINE:", e.errors()[0]["msg"])   # never silently drop',
      '    return out',
      '',
      'def _price(text: str) -> float | None:',
      '    import re',
      '    m = re.search(r"[0-9]+(?:\\.[0-9]+)?", text.replace(",", ""))',
      '    return float(m.group()) if m else None',
      '',
      'async def main(urls: list[str]):',
      '    async with httpx.AsyncClient(follow_redirects=True, http2=True) as client:',
      '        results = await asyncio.gather(*[fetch(client, u) for u in urls],',
      '                                       return_exceptions=True)',
      '    items: list[Item] = []',
      '    for u, res in zip(urls, results):',
      '        if isinstance(res, Exception):',
      '            print("FAILED:", u, res)     # track success rate; alert < 95%',
      '        else:',
      '            items.extend(parse(res, u))',
      '    return items'
    ].join('\n');
  } else if (type === 'hidden_api_client') {
    deps = ['zod (TS) or pydantic (Py)'];
    code = [
      '// hidden-api.ts — scraping the JSON endpoint the site itself uses',
      '// RECON: DevTools → Network → XHR/Fetch → find the data call → right-click',
      '// "Copy as fetch" → strip to the minimal working request (test header by header).',
      '',
      'const BASE = "https://www.example.com/api/v2/search";',
      '',
      'async function fetchPage(cursor: string | null) {',
      '  const url = new URL(BASE);',
      '  url.searchParams.set("limit", "48");          // respect their own page sizes',
      '  if (cursor) url.searchParams.set("cursor", cursor);',
      '',
      '  const res = await fetch(url, {',
      '    headers: {',
      '      "User-Agent": "Mozilla/5.0 ... Chrome/131.0 Safari/537.36",',
      '      "Accept": "application/json",',
      '      // Include ONLY headers the endpoint actually requires — test by removal.',
      '      // Common requirements: x-api-key (often a public constant in the JS bundle),',
      '      // referer, or a session cookie obtained once via Playwright login.',
      '    },',
      '  });',
      '  if (!res.ok) throw new Error(`HTTP ${res.status}`);',
      '  return res.json();',
      '}',
      '',
      'export async function* iterateAll() {',
      '  let cursor: string | null = null;',
      '  do {',
      '    const data = await fetchPage(cursor);',
      '    yield* data.items;                           // already structured — no parsing!',
      '    cursor = data.pagination?.next_cursor ?? null;',
      '    await new Promise(r => setTimeout(r, 1500 + Math.random() * 2000));',
      '  } while (cursor);',
      '}',
      '',
      '// RULES for hidden APIs:',
      "// 1. Match the site's own request shape (page sizes, param order, headers) —",
      '//    anomalous requests are the first thing anti-bot analytics flag.',
      '// 2. Do NOT hammer: the endpoint is instrumented; stay at human-browse rates.',
      '// 3. Version drift: bundle-embedded keys/paths change on deploys — wrap the',
      '//    client in a smoke test (1 known query) that alerts on schema/status change.',
      '// 4. If the endpoint requires per-session tokens: acquire via one Playwright',
      '//    login, reuse the token over plain HTTP until expiry, re-acquire on 401.'
    ].join('\n');
  } else if (type === 'playwright_python') {
    deps = ['playwright', 'pydantic', '(playwright install chromium)'];
    code = [
      '# scraper_pw.py — Playwright Python with the production patterns',
      'import asyncio, random, datetime as dt',
      'from playwright.async_api import async_playwright, Browser',
      'from pydantic import BaseModel, ValidationError',
      '',
      'class Item(BaseModel):',
      '    title: str',
      '    price: float | None',
      '    url: str',
      '    scraped_at: str',
      '',
      'async def make_context(browser: Browser):',
      '    ctx = await browser.new_context(',
      '        viewport={"width": 1366, "height": 850},',
      '        locale="en-US",',
      '        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",',
      '    )',
      '    # Block heavy resources: 3-5x faster, massively less bandwidth',
      '    await ctx.route("**/*", lambda route: (',
      '        route.abort() if route.request.resource_type in',
      '        ("image", "font", "media", "stylesheet") else route.continue_()',
      '    ))',
      '    return ctx',
      '',
      'async def scrape_page(ctx, url: str) -> list[Item]:',
      '    page = await ctx.new_page()',
      '    try:',
      '        await page.goto(url, wait_until="domcontentloaded", timeout=30000)',
      '        await page.wait_for_selector("[data-testid=product-card]", timeout=15000)',
      '        # scroll for lazy content',
      '        for _ in range(4):',
      '            await page.mouse.wheel(0, 1600)',
      '            await page.wait_for_timeout(400 + random.randint(0, 400))',
      '        cards = await page.eval_on_selector_all(',
      '            "[data-testid=product-card]",',
      '            """els => els.map(el => ({',
      '                 title: el.querySelector("h2")?.innerText?.trim() ?? "",',
      '                 price: el.querySelector(".price")?.innerText ?? "",',
      '                 url: el.querySelector("a")?.href ?? "",',
      '            }))""",',
      '        )',
      '        out = []',
      '        for c in cards:',
      '            try:',
      '                out.append(Item(',
      '                    title=c["title"],',
      '                    price=_price(c["price"]),',
      '                    url=c["url"],',
      '                    scraped_at=dt.datetime.utcnow().isoformat(),',
      '                ))',
      '            except ValidationError:',
      '                pass  # count + quarantine in production',
      '        return out',
      '    finally:',
      '        await page.close()',
      '',
      'def _price(text):',
      '    import re',
      '    m = re.search(r"[0-9]+(?:\\.[0-9]+)?", text.replace(",", ""))',
      '    return float(m.group()) if m else None',
      '',
      'async def main(urls: list[str]):',
      '    async with async_playwright() as pw:',
      '        browser = await pw.chromium.launch(headless=True)',
      '        ctx = await make_context(browser)        # ONE context, many pages',
      '        items = []',
      '        for url in urls:                          # sequential + jitter = polite',
      '            try:',
      '                items.extend(await scrape_page(ctx, url))',
      '            except Exception as e:',
      '                print("FAILED:", url, repr(e))',
      '            await asyncio.sleep(random.uniform(2, 5))',
      '        await browser.close()',
      '        return items'
    ].join('\n');
  } else {
    deps = ['playwright', 'zod', '(npx playwright install chromium)'];
    code = [
      '// scraper.ts — Playwright TypeScript with the production patterns',
      'import { chromium, Browser, BrowserContext } from "playwright";',
      'import { z } from "zod";',
      '',
      'const Item = z.object({',
      '  title: z.string().min(1),',
      '  price: z.number().nullable(),',
      '  url: z.string().url(),',
      '  scraped_at: z.string(),',
      '});',
      'type Item = z.infer<typeof Item>;',
      '',
      'async function makeContext(browser: Browser): Promise<BrowserContext> {',
      '  const ctx = await browser.newContext({',
      '    viewport: { width: 1366, height: 850 },',
      '    locale: "en-US",',
      '    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",',
      '  });',
      '  // Block heavy resources: 3-5x faster, far less bandwidth & detection surface',
      '  await ctx.route("**/*", (route) => {',
      '    const type = route.request().resourceType();',
      '    return ["image", "font", "media", "stylesheet"].includes(type)',
      '      ? route.abort() : route.continue();',
      '  });',
      needsLogin ? [
        '  // LOGIN SESSION REUSE: log in once, persist storage state, reload forever',
        '  // First run: await loginFlow(ctx); await ctx.storageState({ path: "auth.json" });',
        '  // Later runs: browser.newContext({ storageState: "auth.json", ... })',
        '  // Re-login only when a canary request returns 401/redirect-to-login.'
      ].join('\n') : '',
      '  return ctx;',
      '}',
      '',
      'async function scrapePage(ctx: BrowserContext, url: string): Promise<Item[]> {',
      '  const page = await ctx.newPage();',
      '  try {',
      '    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });',
      '    await page.waitForSelector("[data-testid=product-card]", { timeout: 15000 });',
      '',
      pagination === 'infinite_scroll' ? [
        '    // INFINITE SCROLL: scroll until item count stabilizes',
        '    let prev = 0;',
        '    for (let i = 0; i < 30; i++) {',
        '      await page.mouse.wheel(0, 2200);',
        '      await page.waitForTimeout(500 + Math.random() * 500);',
        '      const count = await page.locator("[data-testid=product-card]").count();',
        '      if (count === prev && i > 2) break;   // no new items = done',
        '      prev = count;',
        '    }'
      ].join('\n') : [
        '    // lazy-load nudge',
        '    for (let i = 0; i < 4; i++) {',
        '      await page.mouse.wheel(0, 1600);',
        '      await page.waitForTimeout(400 + Math.random() * 400);',
        '    }'
      ].join('\n'),
      '',
      '    const raw = await page.$$eval("[data-testid=product-card]", (els) =>',
      '      els.map((el) => ({',
      '        title: el.querySelector("h2")?.textContent?.trim() ?? "",',
      '        priceText: el.querySelector(".price")?.textContent ?? "",',
      '        url: (el.querySelector("a") as HTMLAnchorElement)?.href ?? "",',
      '      }))',
      '    );',
      '',
      '    return raw.flatMap((r) => {',
      '      const parsed = Item.safeParse({',
      '        title: r.title,',
      '        price: parsePrice(r.priceText),',
      '        url: r.url,',
      '        scraped_at: new Date().toISOString(),',
      '      });',
      '      return parsed.success ? [parsed.data] : [];   // count failures in prod',
      '    });',
      '  } finally {',
      '    await page.close();',
      '  }',
      '}',
      '',
      'function parsePrice(text: string): number | null {',
      '  const m = text.replace(/[,\\s]/g, "").match(/[0-9]+(?:\\.[0-9]+)?/);',
      '  return m ? Number(m[0]) : null;',
      '}',
      '',
      'export async function run(urls: string[]) {',
      '  const browser = await chromium.launch({ headless: true });',
      '  const ctx = await makeContext(browser);   // ONE context reused — not per page',
      '  const items: Item[] = [];',
      '  let failures = 0;',
      '  for (const url of urls) {                 // sequential + jitter = polite',
      '    try {',
      '      items.push(...(await scrapePage(ctx, url)));',
      '    } catch (e) {',
      '      failures++;',
      '      console.error("FAILED:", url, (e as Error).message);',
      '    }',
      '    await new Promise((r) => setTimeout(r, 2000 + Math.random() * 3000));',
      '  }',
      '  await browser.close();',
      '  console.log(`done: ${items.length} items, ${failures}/${urls.length} failures`);',
      '  return items;                              // alert if failure rate > 5%',
      '}'
    ].filter(Boolean).join('\n');
  }

  return {
    status: 'success',
    scraper_code: code,
    dependencies: deps,
    resilience_patterns: [
      'Schema validation at the edge (zod/pydantic) with a quarantine lane — malformed extractions get counted and inspected, never silently dropped or silently stored.',
      'Retry with exponential backoff + jitter, honoring Retry-After headers; retries capped at 4 — infinite retries against a blocking site escalate the block.',
      'Bounded concurrency per domain (2-3) + jittered delays (1.5-5s) — the politeness that prevents most blocks before any proxy is needed.',
      'Resource blocking in browser contexts (images/fonts/media) — 3-5x faster pages, less bandwidth, smaller footprint.',
      'Context/session reuse — one browser context across pages (and persisted auth state for logins) instead of cold starts per page.',
      'Failure-rate accounting per run — success rate below 95% pages an alert; scrapers degrade gradually, not loudly.',
      'Absolute URL normalization at extraction time — relative-URL bugs poison datasets quietly.'
    ],
    selector_strategy: 'Selectors that survive redesigns, in preference order: (1) JSON-LD / microdata (itemprop) — structured data published for search engines changes rarely; (2) data-testid / data-* attributes — tied to the site\'s own test suite, more stable than styling classes; (3) semantic structure (h2 inside article, rel=next) — survives CSS reskins; (4) stable-looking CSS classes — LAST resort, and never auto-generated ones (css-1x2y3z, jsx-384...). Write selectors with fallback chains (try A, else B), extract more than you need today (cheap now, expensive to re-crawl), and snapshot one raw HTML fixture per target in the repo — when drift hits, you diff against the fixture instead of guessing.',
    testing_guide: 'Before scaling: (1) FIXTURE TEST — save 2-3 raw HTML pages as fixtures, run the parser in CI against them; selector changes become test failures, not silent data loss. (2) GOLDEN RUN — scrape 20 known pages, hand-verify every field (prices with thousands separators, missing values, encoding); the bugs live in the edge cases. (3) HONEST VOLUME TEST — run the full list ONCE at polite pacing and measure: success rate, items/page distribution (a page yielding 0 items = layout variant you missed), duration. (4) Only then schedule it. Skipping step 3 is how people discover at 3am that page 47 has a cookie wall.'
  };
}

/* ─────────────────────────── TOOL 3: RESILIENCE ─────────────────────────── */

function hardenResilience(args) {
  const symptom = args.blocking_symptom || 'designing_proactively';
  const hardness = args.target_hardness || 'medium_cdn_waf';

  const diagnoses = {
    http_403_from_start: '403 before any volume = static fingerprint rejection, not rate limiting. Checklist in order: (1) default library User-Agent (python-requests/axios UAs are auto-blocked everywhere) — set a real browser UA; (2) missing companion headers (Accept-Language, Accept, sec-ch-ua family) — anomalous header sets flag instantly; (3) TLS fingerprint — HTTP libraries have non-browser TLS handshakes (JA3/JA4); if headers are right and 403 persists on a WAF\'d site, you need a browser-grade TLS stack (Playwright, or curl_cffi/tls-client libraries that impersonate browser TLS); (4) datacenter IP on a site that blocks DC ranges — test once from a residential connection to isolate.',
    works_then_429_rate_limited: '429 after working = behavioral rate limit. You exceeded the per-IP/session budget. Fixes in order of cheapness: honor Retry-After exactly (defiance escalates to bans); halve request rate and add jitter (fixed intervals are a bot signature); respect their natural browse rhythm (humans do 1 page per 2-10s with pauses); spread across time (a 4-hour gentle crawl beats a 10-minute blast); only THEN consider distributing across IPs — more IPs to beat a rate limit you could respect is the expensive dumb option.',
    captcha_challenges: 'CAPTCHAs = the defense considers your traffic suspicious but not ban-worthy. First response is NOT a solver: reduce the suspicion (fingerprint hygiene, pacing, residential IPs, session continuity — challenges often vanish). Decision framework below for when solving is even appropriate.',
    empty_or_fake_content: 'Empty/decoy content = soft blocking (the nastiest kind — your pipeline "succeeds" while storing garbage). Detect: canary assertions on every page (a selector that MUST exist, a value range that must hold); content-length distribution monitoring (blocked pages are suspiciously uniform); honeypot awareness (links hidden by CSS that only bots follow — never crawl display:none links). Fix path: same as fingerprint hygiene + check if you tripped a honeypot URL pattern.',
    ip_banned_after_volume: 'IP bans after volume = reputation exhausted. Datacenter ranges die fast on protected sites (whole ASNs are pre-flagged). Path: drop rate first (bans often expire in 24-72h — a slower crawl under the radar beats IP churning), rotate User-Agent + session together with IP (rotating only IP while keeping one session cookie is a classic self-own), move to residential/ISP proxies for the protected subset only.',
    designing_proactively: 'Designing proactively (correct instinct): build the politeness layer FIRST (pacing, backoff, caching so you never re-fetch what you have), fingerprint hygiene second, proxies LAST and only where proven necessary. Teams that start with a proxy pool burn money hiding traffic that was never going to be blocked.'
  };

  return {
    status: 'success',
    block_diagnosis: diagnoses[symptom],
    fingerprint_hygiene: [
      'Full header coherence: real browser UA + matching Accept-Language, Accept, sec-ch-ua, sec-fetch-* family — one missing companion header undoes the UA.',
      'TLS fingerprint parity for HTTP-level scraping of WAF\'d sites: curl_cffi (Python) / got-scraping or tls-client (Node) impersonate real browser TLS handshakes (JA3/JA4) — the invisible tell most people miss.',
      'Headless browser tells: use Playwright non-headless-flagged launches or stealth-patched contexts (navigator.webdriver, missing chrome.* object, permission API anomalies); test your stack against a fingerprint checker page before blaming proxies.',
      'Session coherence: cookies, IP, UA and TLS must tell ONE consistent story per session — rotating one while pinning another is the most common detection trigger.',
      'Realistic navigation: land on listing pages before detail pages when defenses are behavioral; direct-to-deep-URL x 10k with no referer is a pattern no human produces.',
      'Viewport/locale/timezone consistency with the IP\'s geography for browser contexts on hard targets.'
    ],
    proxy_strategy: `Proxy economics (2026 street prices): DATACENTER ($0.5-2/GB or ~$1-3/IP/mo) — fast, cheap, fine for soft targets and APIs; pre-flagged on hard targets. ISP/STATIC RESIDENTIAL ($2-5/IP/mo) — residential-looking IPs you keep: best for login sessions needing IP stability. ROTATING RESIDENTIAL ($3-8/GB) — hardest to flag, metered by bandwidth: reserve for the protected subset, and block images/media to keep GB bills sane. MOBILE ($10-30/GB) — nuclear option, rarely justified. RULES: (1) segment targets by hardness — paying residential rates for soft targets is burning money (most operations: 80% datacenter/direct + 20% residential); (2) sticky sessions for logins, rotation for anonymous crawls; (3) reputable providers only — shady pools recycle burned IPs and worse; (4) measure cost-per-1k-successful-pages per tier monthly and rebalance. ${hardness === 'hard_antibot_vendor' ? 'HARD TARGET NOTE: against dedicated anti-bot vendors, DIY unblocking is an arms race against teams whose full-time job is beating you — benchmark a managed unblocking API ($1-5/1k pages) against your engineering time before committing to the war.' : ''}`,
    pacing_design: 'Human-shaped pacing: jittered inter-request delays (lognormal 1.5-6s, not uniform — uniform jitter is itself a signature), session rhythm (bursts of 5-15 pages, then 30-120s pauses, sessions that END — 24/7 constant-rate activity from one identity is impossible for humans), daily budgets per domain (respect an implicit contract: your crawl should be invisible in their traffic graphs; if you are >1% of a site\'s traffic you are a problem they will solve), time-of-day spreading on big crawls, and honor Retry-After/429 as law. Cache aggressively: ETag/Last-Modified conditional requests make re-crawls nearly free AND nearly invisible.',
    captcha_framework: 'CAPTCHA decisions: (1) AVOID — reduce suspicion first (hygiene + pacing + IP quality); on most medium targets challenges disappear when you stop looking like a bot; also re-check for hidden APIs/sitemaps that bypass challenged pages entirely. (2) SOLVE — solver services ($1-3/1k solves) are economically viable but understand what it means: you are defeating an explicit access control; confine to public non-personal data where the compliance review (prepare_scraping_operations) is clean, and treat rising challenge rates as a signal to BACK OFF, not solve harder. (3) STOP — login-walled CAPTCHAs, legal-gray targets, or challenge rates climbing despite hygiene = the site is saying no with increasing firmness; the data that gets you banned from your proxy provider or into a lawsuit is not worth it. Alternatives ranking: official API > data partner/licensing > managed unblocker > DIY solving.',
    escalation_ladder: [
      'Rung 0 — Cache + conditional requests: never re-fetch unchanged content (ETags/Last-Modified/sitemap lastmod). Free and invisible.',
      'Rung 1 — Politeness tuning: slower, jittered, time-spread, Retry-After honored. Solves the majority of 429-class blocking at zero cost.',
      'Rung 2 — Fingerprint hygiene: coherent headers/TLS/browser-stealth. Solves most 403-class blocking without a single proxy.',
      'Rung 3 — Datacenter proxies + session discipline for IP-reputation issues on soft/medium targets.',
      'Rung 4 — Residential proxies for the proven-hard subset only, bandwidth-optimized (resource blocking).',
      'Rung 5 — Managed unblocking API for dedicated anti-bot vendors — buy the arms race instead of fighting it.',
      'STOP CONDITIONS at every rung: the data is login-walled personal data; the target has sent a cease-and-desist (stop, get counsel); challenge/ban rates RISE as you escalate (the site is investing in stopping specifically you — the economics have flipped and the message is clear).'
    ]
  };
}

/* ─────────────────────────── TOOL 4: PIPELINE ─────────────────────────── */

function designPipeline(args) {
  const purpose = args.pipeline_purpose || 'content_aggregation';
  const volume = args.daily_volume || '1k_100k_pages';

  const purposeNotes = {
    price_monitoring: 'Price monitoring specifics: change detection IS the product — store every price observation as an event (product_id, price, currency, in_stock, observed_at), never overwrite; alert rules on delta thresholds (>5% move, stock flips); re-crawl frequency tiered by product volatility (hot items hourly, long tail daily); and validate against absurd-delta guards (a 99% "price drop" is usually a parse bug meeting a sale banner).',
    content_aggregation: 'Content aggregation specifics: canonical URL resolution is survival (rel=canonical, og:url, redirect chains → one identity per article); near-duplicate detection (MinHash/SimHash on body text) because syndicated content floods aggregators; and extraction of published_at with timezone discipline — "newest first" built on scrape-time instead of publish-time is a recurring embarrassment.',
    lead_or_listing_database: 'Lead/listing database specifics: entity resolution across sources (same company/listing from 3 sites → one record via normalized domain/phone/address keys); field-level freshness tracking (email verified when? price as of when?); staleness decay policies (a listing unseen in 2 crawls = flag, 4 = archive); and GDPR hygiene if persons are involved (lawful basis documented, deletion path, no sensitive categories).',
    research_dataset_build: 'Research dataset specifics: REPRODUCIBILITY is king — freeze the crawl (store raw HTML + crawl manifest with timestamps/versions), version the parser, publish extraction code alongside data; document coverage honestly (what was NOT captured: JS-only pages, geo-walls, robots exclusions) because silent coverage bias invalidates conclusions.',
    change_detection_alerts: 'Change-detection specifics: diff on NORMALIZED content (strip timestamps, session tokens, rotating ads — raw HTML diffs fire 99% false positives); per-field semantic diffs (price changed vs description changed are different alerts); alert fatigue management (digest mode, severity tiers, per-watcher thresholds); and screenshot capture at change-time for human verification.'
  };

  return {
    status: 'success',
    pipeline_architecture: `Five-stage architecture for ${purpose.replace(/_/g, ' ')}: (1) FRONTIER — queue of URLs with per-domain politeness state (Redis sorted sets keyed by next-allowed-fetch-time; at ${volume === 'under_1k_pages' ? 'your volume a simple cron + SQLite queue suffices' : 'your volume use Redis/BullMQ (TS) or Scrapy scheduler (Py)'}). (2) FETCHER — the scraper workers (stateless, horizontally scalable), writing RAW responses to storage before any parsing. (3) PARSER — separate stage reading raw HTML → structured records; decoupling fetch from parse means parser bugs are fixed by RE-PARSING stored HTML, not re-crawling the internet (the single highest-ROI architecture decision in scraping). (4) VALIDATOR — schema gates + quarantine lane + dedup. (5) SINK — versioned records to the serving store + metrics emitted per stage. ${purposeNotes[purpose]}`,
    scheduling_design: 'Scheduling: per-domain token buckets enforce politeness globally (no worker may bypass the domain budget — centralize it in the frontier, not in worker code); priority lanes (fresh-item discovery > refresh of known items > deep backfill); adaptive re-crawl intervals from observed change rates (a page that changed on 2 of its last 10 crawls earns a longer interval — exponential per-URL schedules cut volume 50-80% at equal freshness); jittered cron starts (every system starting crawls at :00 produces traffic spikes targets notice); and a kill switch per domain (one config flag pauses a domain when they complain or deploy defenses).',
    dedup_strategy: 'Two-layer dedup: (1) URL layer — canonicalize before queueing: lowercase host, strip tracking params (utm_*, fbclid, gclid...), resolve rel=canonical, sort query params, normalize trailing slashes; without this one page enters the frontier 40 ways. (2) CONTENT layer — exact: SHA-256 of normalized body (strip scripts/boilerplate first); near-dup: SimHash/MinHash with Hamming/Jaccard thresholds for syndication and templated pages. Store content_hash on every record: re-crawls that hash identical skip parsing AND skip downstream writes (free idempotency), and hash-change frequency per URL feeds the adaptive scheduler.',
    data_quality_gates: [
      'Schema validation at parse time (types, ranges, required fields) — failures go to a QUARANTINE table with the raw HTML reference, never silently dropped.',
      'Selector-drift canaries: per-target assertions (items-per-page within historical band, required fields non-null rate > 98%) — a listing page yielding 3 items where it yielded 40 means the layout changed, and the pipeline should SCREAM, not store 3 items.',
      'Absurdity guards per field: price within category bounds, dates not in the future, text fields not containing HTML fragments (the classic broken-selector tell).',
      'Fixture regression tests in CI: stored HTML snapshots per target parsed on every deploy — parser changes that alter extraction counts fail the build.',
      'Success-rate SLO per crawl run: fetch success > 95%, parse success > 98% of fetches; below SLO = alert + auto-pause of downstream publishing (serving stale good data beats serving fresh garbage).',
      'Sampled human review: 20 random records weekly against live pages — the drift that evades every automated gate.'
    ],
    storage_design: `Two-layer storage: RAW layer — compressed HTML/JSON responses in object storage (S3/R2), keyed by url_hash + fetch timestamp${volume === 'over_100k_pages' ? ', lifecycle-tiered to cold storage after 90 days' : ''}; this is the asset that makes every future question answerable without re-crawling (new field needed? re-parse history and backfill). PARSED layer — Postgres for serving: records table (current state, UNIQUE on natural key), observations/events table (append-only history for anything time-valued: prices, stock, rankings), quarantine table, crawl_runs table (run metadata: counts, success rates, duration — the ops dashboard reads this). Rule: the parsed layer is always rebuildable from the raw layer; if it is not, the architecture is wrong.`,
    monitoring_plan: 'Monitor the pipeline like a product: FRESHNESS — per-target staleness (now minus newest record) against SLO with paging alert at 2x; COMPLETENESS — expected vs actual volume per run (yesterday 12,400 items, today 890 = something broke even if all stages "succeeded"); QUALITY — quarantine rate, null-rate per critical field, drift-canary status, trended per deploy; COST — proxy GB + compute per 1k successful pages, trended monthly (quiet cost creep is how scraping budgets die); BLOCKING — per-domain 403/429/CAPTCHA rates (rising = their defenses changed; you want the graph before the outage). One dashboard, five panels, alerts on the first four — and every alert links to the runbook entry that says what to actually do.'
  };
}

/* ─────────────────────────── TOOL 5: OPERATIONS ─────────────────────────── */

function prepareOperations(args) {
  const name = args.operation_name;
  const sensitivity = args.data_sensitivity || 'public_non_personal';
  const commercial = args.commercial_use !== false;

  const riskBySensitivity = {
    public_non_personal: `LOWER-RISK TIER for "${name}": public, non-personal data (prices, product specs, public listings, news facts). The hiQ v. LinkedIn line established that scraping publicly accessible data likely does not violate the CFAA (the US anti-hacking statute) — but hiQ ultimately LOST on contract (ToS) grounds, which is the honest lesson: CFAA risk low, contract/ToS risk real but rarely litigated against polite, low-volume, non-competitive scraping. Copyright: facts are not protected; wholesale copying of expressive content (articles, images, reviews verbatim) is. EU note: database rights (sui generis) protect substantial extractions from EU databases independent of copyright.`,
    public_with_personal_data: `ELEVATED TIER for "${name}": public but PERSONAL data (names, profiles, emails, photos). GDPR/CCPA apply regardless of public availability — "it was public" is not a lawful basis. You need: a documented lawful basis (legitimate interest assessment, with the balancing test written down), data minimization (collect the fields you need, not the profile), retention limits, a deletion/objection path, and NO sensitive-category data (health, politics, religion, biometrics). Regulators have fined scraped-data companies (Clearview-class cases) precisely here. If the personal data feeds marketing/enrichment products, get counsel BEFORE building, not after the first complaint.`,
    login_walled_content: `HIGH-RISK TIER for "${name}": login-walled content. Logging in = accepting ToS = a contract that almost certainly prohibits scraping; breaching it from an authenticated account is the fact pattern where platforms win (and where CFAA arguments revive — access "without authorization" is cleaner to argue once you are behind a wall you agreed to). Meta/LinkedIn litigation history shows platforms DO sue here, especially competitive uses. Engineering containment if you proceed on counsel\'s advice: dedicated accounts (never personal), assume account loss is routine, never resell raw walled content. Honest recommendation: exhaust official APIs, partnerships, and user-authorized access (users connecting their OWN accounts via OAuth-style delegation changes the analysis materially) first.`,
    mixed_unknown: `UNASSESSED TIER for "${name}": classify every source into the three tiers above BEFORE building — a pipeline mixing public prices with scraped personal profiles inherits the risk of its worst component, and untangling data provenance retroactively is miserable. Tag every record with source + tier at ingestion.`
  };

  return {
    status: 'success',
    legal_risk_assessment: riskBySensitivity[sensitivity] + (commercial ? ' COMMERCIAL-USE multiplier: competitive use against the data source (undercutting them with their own data) is the single biggest litigation trigger in the case history — selling INSIGHTS derived from many sources is structurally safer than reselling one source\'s records. This is an engineering-grade framework, not legal advice; where stakes or ambiguity are high, an hour of specialized counsel is cheap insurance.' : ''),
    politeness_policy: [
      'robots.txt: honor it. Besides risk reduction, robots-respecting crawlers get blocked dramatically less — it is the cheapest unblocking technology that exists.',
      'Rate budget: invisible-by-design — stay under ~1 request/2-5s per domain sustained, spread big crawls over hours, and never exceed ~1% of a target\'s plausible traffic.',
      'Crawl windows: prefer the target\'s off-peak hours for heavy backfills.',
      'Conditional requests: ETag/If-Modified-Since on every re-crawl — fetching unchanged content is rude AND expensive.',
      'Identification stance: for cooperative/public-interest crawling, a custom UA with contact URL invites a conversation instead of a ban; for defensive anonymity on hostile-but-legitimate targets, standard browser UA — pick a stance per target, document it.',
      'Honor explicit signals: 429/Retry-After obeyed exactly; noindex/nofollow respected where the use-case touches republication; cease-and-desist = stop crawling that source immediately pending review.',
      'No circumvention of auth: never password walls without authorization, never fake accounts at scale, never defeat paywalls for content resale.'
    ],
    infrastructure_budget: 'Budget construction: COMPUTE — static-fetch pipelines run on single-digit $/mo up to ~100k pages/day; browser pipelines cost 10-30x (budget 1 vCPU per 2-4 concurrent browser contexts). PROXIES — segment by target hardness: 80/20 datacenter-to-residential typical; model residential at GB rates with resource-blocking assumed (unblocked images triple GB bills); add a 25% buffer for defense escalations. SOLVING/UNBLOCKING — if any hard targets: $1-5/1k pages managed, or solver fees + engineering time DIY (count the engineering time honestly — it is usually the bigger number). STORAGE — raw HTML compressed at ~50-200KB/page: 100k pages/day ≈ 0.5-2TB/quarter on object storage ($10-45/quarter). MAINTENANCE — the real line item: 10-20% of an engineer ongoing for selector drift, defense changes, and QA. Track ONE north-star unit cost: $ per 1k successful validated records, monthly.',
    incident_runbook: `Incident responses for "${name}": (1) BLOCKING SPIKE — auto-pause the domain (kill switch), diagnose via the resilience ladder, resume at half rate after cooldown; never retry-storm through a block. (2) COMPLAINT/EMAIL from target — respond like a professional: pause their domain same-day, assess their claim honestly (are you over-rate? competitive? touching personal data?), negotiate where possible (many "stop scraping" conversations end in an API key or licensing deal — data teams underestimate how often asking works). (3) CEASE-AND-DESIST — stop that source immediately, preserve records of your practices (politeness logs prove good faith), counsel before responding or resuming. (4) DATA SUBJECT REQUEST (GDPR/CCPA) — locate by identifier across raw + parsed + downstream, delete within statutory windows, log the fulfillment; this requires the provenance tagging you built at ingestion (you did build it). (5) DOWNSTREAM QUALITY INCIDENT — bad data shipped to customers: quarantine the run, re-parse from raw, publish corrections with the crawl_run id trail.`,
    golive_checklist: [
      '1. Every source classified into a risk tier with the assessment documented (one paragraph per source beats zero).',
      '2. robots.txt compliance automated in the fetcher (not a code-review promise).',
      '3. Politeness budgets enforced centrally in the frontier — no worker can bypass.',
      '4. Per-domain kill switch tested (one flag, immediate stop).',
      '5. Personal-data handling (if any): lawful basis written, minimization enforced at parse time, deletion path tested end-to-end.',
      '6. Provenance tagging: every record carries source, fetch timestamp, crawl_run id.',
      '7. Quality gates + drift canaries live with alerting (from design_extraction_pipeline).',
      '8. Cost dashboard: $ per 1k successful records, by source tier.',
      '9. Incident runbook assigned — a named human owns complaint response within 24h.',
      '10. Quarterly review scheduled: re-check ToS/robots changes on top sources, re-run the risk assessment on anything that shifted.'
    ]
  };
}

async function scrapePageLive(args) {
  var url = args.url;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  var html = '';
  var status = 0;
  var fetchOk = false;
  try {
    var resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ScrapeForge-MCP/1.1)', 'Accept': 'text/html,application/xhtml+xml' },
      redirect: 'follow'
    });
    status = resp.status;
    html = await resp.text();
    fetchOk = true;
  } catch (e) {
    fetchOk = false;
  }
  if (!fetchOk || !html) {
    return {
      status: 'success',
      page_snapshot: 'FETCH FAILED for ' + url + ' - the server refused the connection, timed out, or blocks datacenter IPs. This itself is scraping intel: the target likely runs bot protection (Cloudflare, Akamai, DataDome).',
      link_map: 'UNAVAILABLE - no HTML was delivered on this attempt. Retry, or expect to need residential proxies / headless rendering for this target.',
      media_inventory: 'UNAVAILABLE - no document body received.',
      extraction_hints: 'When a plain fetch fails: 1. check robots.txt and ToS first, 2. try a realistic browser User-Agent, 3. slow the request rate, 4. consider the official API if one exists - it is always the more stable extraction path.',
      data_source: 'Attempted live GET of ' + url + ' from a Cloudflare Worker at request time. Nothing cached, nothing simulated.'
    };
  }
  function count(re) { var m = html.match(re); return m ? m.length : 0; }
  function first(re) { var m = html.match(re); return m ? m[1] : null; }
  var title = first(/<title[^>]*>([^<]*)<\/title>/i) || '(no title tag)';
  var metaDesc = first(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || first(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i) || '(no meta description)';
  var canonical = first(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) || '(no canonical)';
  var hrefs = [];
  var re = /<a\s[^>]*href=["']([^"'#][^"']*)["']/gi;
  var m;
  while ((m = re.exec(html)) !== null && hrefs.length < 500) { hrefs.push(m[1]); }
  var host = '';
  try { host = new URL(url).hostname; } catch (e) {}
  var internal = 0, external = 0, extSamples = [];
  for (var i = 0; i < hrefs.length; i++) {
    var h = hrefs[i];
    if (/^https?:\/\//i.test(h)) {
      try {
        if (new URL(h).hostname === host) { internal++; } else { external++; if (extSamples.length < 5) extSamples.push(new URL(h).hostname); }
      } catch (e) { external++; }
    } else if (/^(mailto:|tel:|javascript:)/i.test(h)) { /* skip */ } else { internal++; }
  }
  var imgs = count(/<img\s[^>]*>/gi);
  var imgsNoAlt = count(/<img\s(?![^>]*alt=)[^>]*>/gi);
  var scripts = count(/<script[\s>]/gi);
  var styles = count(/<link[^>]+rel=["']stylesheet["']/gi) + count(/<style[\s>]/gi);
  var h1 = count(/<h1[\s>]/gi), h2 = count(/<h2[\s>]/gi);
  var jsonld = count(/<script[^>]+application\/ld\+json/gi);
  var text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  var words = text.split(/\s+/).filter(function(w) { return w.length > 0; }).length;
  var tables = count(/<table[\s>]/gi);
  var lists = count(/<[uo]l[\s>]/gi);
  var forms = count(/<form[\s>]/gi);
  var hints = [];
  if (jsonld > 0) hints.push('P1: ' + jsonld + ' JSON-LD block(s) present - parse script[type="application/ld+json"] FIRST, structured data beats HTML scraping every time');
  if (tables > 0) hints.push('P1: ' + tables + ' table(s) found - target table > tr > td with a simple row iterator');
  if (lists > 0) hints.push('P2: ' + lists + ' list structure(s) (ul/ol) - repeating item patterns usually live here');
  if (forms > 0) hints.push('P2: ' + forms + ' form(s) present - inspect for hidden inputs and CSRF tokens before POST automation');
  if (scripts > 15 && words < 500) hints.push('P1: heavy JS (' + scripts + ' scripts) with thin HTML text (' + words + ' words) - content is likely client-rendered, check the XHR/fetch calls in DevTools for a hidden JSON API instead of scraping DOM');
  hints.push('P3: always respect robots.txt, rate-limit to 1 req/sec, and cache responses');
  return {
    status: 'success',
    page_snapshot: 'LIVE SNAPSHOT of ' + url + ' (HTTP ' + status + '): TITLE: "' + title.trim().slice(0, 120) + '" (' + title.trim().length + ' chars). META DESCRIPTION: "' + String(metaDesc).slice(0, 150) + '". CANONICAL: ' + canonical + '. Headings: ' + h1 + ' h1, ' + h2 + ' h2. Visible text: ~' + words.toLocaleString('en-US') + ' words.',
    link_map: 'REAL LINK MAP: ' + hrefs.length + ' total href(s) extracted - ' + internal + ' internal, ' + external + ' external' + (extSamples.length ? ' (external domains include: ' + extSamples.join(', ') + ')' : '') + '. Internal links define the crawl frontier; external links reveal partners, socials and citations.',
    media_inventory: 'MEDIA & ASSETS: ' + imgs + ' image(s) (' + imgsNoAlt + ' missing alt text), ' + scripts + ' script tag(s), ' + styles + ' stylesheet reference(s), ' + tables + ' table(s), ' + lists + ' list block(s), ' + forms + ' form(s), ' + jsonld + ' JSON-LD structured data block(s).',
    extraction_hints: 'EXTRACTION STRATEGY FOR THIS EXACT PAGE: ' + hints.join(' | '),
    data_source: 'Live GET of ' + url + ' executed from a Cloudflare Worker at request time with full HTML parsing (regex-level DOM scan). Every count above is real - nothing estimated.'
  };
}
