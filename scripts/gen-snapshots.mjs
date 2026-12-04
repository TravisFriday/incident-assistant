// Generates fake OpenTelemetry Demo telemetry snapshots into data/snapshots/.
// Deterministic (seeded) so evals are repeatable. Run: npm run gen:snapshots
import { writeFileSync, mkdirSync } from "node:fs";

let seed = 42;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pick = (a) => a[Math.floor(rand() * a.length)];

const SERVICES = [
  "frontend", "checkout", "payment", "cart", "valkey", "product-catalog",
  "recommendation", "ad", "currency", "shipping", "email", "quote",
  "accounting", "fraud-detection", "kafka",
];
const START = Date.parse("2026-12-01T14:00:00Z");
const MIN = 60_000;
const iso = (t) => new Date(t).toISOString();

const INFO_LINES = {
  frontend: ["GET /api/products 200", "GET /api/recommendations 200", "GET / 200"],
  checkout: ["[PlaceOrder] user_id=%u user_currency=USD", "order confirmation email sent"],
  payment: ["Transaction complete.", "Charge request received."],
  cart: ["AddItemAsync called with userId=%u", "GetCartAsync called with userId=%u"],
  "product-catalog": ["GetProduct id=66VCHSJNUP", "ListProducts returned 10 products"],
  recommendation: ["Receive ListRecommendations for product ids", "Cache hit for recommendations"],
  ad: ["Targeted ad request received for [telescopes]"],
  currency: ["Convert conversion successful"],
  shipping: ["GetQuote received", "ShipOrder tracking_id generated"],
  email: ["Order confirmation email sent to: %u@example.com"],
  quote: ["Calculated quote: 8.99"],
  accounting: ["Order details: order_id=%o consumed from orders"],
  "fraud-detection": ["Consumed record with orderId: %o"],
  kafka: ["[GroupCoordinator] Member joined group accounting"],
  valkey: ["DB 0: 1243 keys"],
};

const fill = (s) => s.replace("%u", Math.floor(rand() * 1e8).toString(36)).replace("%o", String(Math.floor(rand() * 1e6)));

function baseline(minutes = 30) {
  const logs = [];
  for (let m = 0; m < minutes; m++) {
    for (let i = 0; i < 4; i++) {
      const service = pick(SERVICES.filter((s) => INFO_LINES[s]));
      logs.push({ ts: iso(START + m * MIN + Math.floor(rand() * MIN)), service, level: "info", message: fill(pick(INFO_LINES[service])) });
    }
    if (rand() < 0.15) {
      // background noise: harmless warnings unrelated to the incident
      logs.push({ ts: iso(START + m * MIN + 30_000), service: pick(["ad", "currency", "shipping"]), level: "warn", message: pick(["slow GC pause 120ms", "retrying DNS lookup", "deprecated config key ignored"]) });
    }
  }
  return logs;
}

function series(minutes, fn) {
  return Array.from({ length: minutes }, (_, m) => ({ ts: iso(START + m * MIN), value: Math.round(fn(m) * 1000) / 1000 }));
}

function baseMetrics(minutes = 30) {
  const metrics = {};
  for (const s of SERVICES) {
    metrics[s] = {
      error_rate: series(minutes, () => 0.002 + rand() * 0.003),
      p95_latency_ms: series(minutes, () => 40 + rand() * 25),
      request_rate: series(minutes, () => 20 + rand() * 6),
      memory_mb: series(minutes, () => 180 + rand() * 20),
    };
  }
  return metrics;
}

const flagsOff = {
  paymentFailure: 0, paymentUnreachable: false, cartFailure: false,
  productCatalogFailure: false, recommendationCacheFailure: false,
  kafkaQueueProblems: 0, emailMemoryLeak: 0, adHighCpu: false,
};

function errLogs(service, fromMin, perMin, messages, attrs = {}) {
  const out = [];
  for (let m = fromMin; m < 30; m++) {
    for (let i = 0; i < perMin; i++) {
      out.push({ ts: iso(START + m * MIN + Math.floor(rand() * MIN)), service, level: "error", message: pick(messages), attrs });
    }
  }
  return out;
}

const scenarios = [];

// 1. Payment failure (flag paymentFailure). Errors propagate checkout -> frontend.
{
  const metrics = baseMetrics();
  metrics.payment.error_rate = series(30, (m) => (m >= 12 ? 0.48 + rand() * 0.04 : 0.003));
  metrics.checkout.error_rate = series(30, (m) => (m >= 12 ? 0.45 + rand() * 0.04 : 0.003));
  metrics.frontend.error_rate = series(30, (m) => (m >= 12 ? 0.08 + rand() * 0.02 : 0.003));
  scenarios.push({
    id: "payment-failure",
    alert: { title: "Checkout error rate above 5%", service: "checkout", signal: "error_rate", severity: "P1", fired_at: iso(START + 14 * MIN), summary: "oteldemo.CheckoutService/PlaceOrder error rate is 46% (threshold 5%) for 2 minutes." },
    flags: { ...flagsOff, paymentFailure: 0.5 },
    metrics,
    logs: [
      ...baseline(),
      ...errLogs("payment", 12, 3, ["Payment request failed. Invalid token. app.loyalty.level=gold"], { "rpc.method": "Charge" }),
      ...errLogs("checkout", 12, 3, ["failed to charge card: could not charge the card: rpc error: code = Unknown desc = Payment request failed. Invalid token."]),
      ...errLogs("frontend", 12, 1, ["POST /api/checkout 500 failed to complete the order"]),
    ],
  });
}

// 2. Payment unreachable (checkout points at a bad address).
{
  const metrics = baseMetrics();
  metrics.checkout.error_rate = series(30, (m) => (m >= 10 ? 0.97 + rand() * 0.02 : 0.003));
  metrics.payment.request_rate = series(30, (m) => (m >= 10 ? 0.1 * rand() : 20 + rand() * 6));
  metrics.checkout.p95_latency_ms = series(30, (m) => (m >= 10 ? 2000 + rand() * 300 : 60));
  scenarios.push({
    id: "payment-unreachable",
    alert: { title: "Checkout error rate above 5%", service: "checkout", signal: "error_rate", severity: "P1", fired_at: iso(START + 12 * MIN), summary: "oteldemo.CheckoutService/PlaceOrder error rate is 98% (threshold 5%)." },
    flags: { ...flagsOff, paymentUnreachable: true },
    metrics,
    logs: [
      ...baseline().filter((l) => !(l.service === "payment" && Date.parse(l.ts) >= START + 10 * MIN)),
      ...errLogs("checkout", 10, 4, ["failed to charge card: rpc error: code = Unavailable desc = connection error: dial tcp: lookup badAddress: no such host"]),
      ...errLogs("frontend", 10, 2, ["POST /api/checkout 500 failed to complete the order"]),
    ],
  });
}

// 3. Cart failure (Valkey / EmptyCart).
{
  const metrics = baseMetrics();
  metrics.cart.error_rate = series(30, (m) => (m >= 8 ? 0.3 + rand() * 0.05 : 0.002));
  metrics.frontend.error_rate = series(30, (m) => (m >= 8 ? 0.12 + rand() * 0.03 : 0.003));
  scenarios.push({
    id: "cart-failure",
    alert: { title: "Frontend 5xx rate above 2%", service: "frontend", signal: "error_rate", severity: "P2", fired_at: iso(START + 10 * MIN), summary: "HTTP 5xx on frontend is 13% (threshold 2%), mostly /api/cart." },
    flags: { ...flagsOff, cartFailure: true },
    metrics,
    logs: [
      ...baseline(),
      ...errLogs("cart", 8, 3, ["Can't access cart storage. System.ApplicationException: Wasn't able to connect to redis", "EmptyCartAsync failed: Can't access cart storage"]),
      ...errLogs("frontend", 8, 3, ["GET /api/cart 500 rpc error: code = FailedPrecondition desc = Can't access cart storage"]),
    ],
  });
}

// 4. Product catalog failure for one product id.
{
  const metrics = baseMetrics();
  metrics["product-catalog"].error_rate = series(30, (m) => (m >= 5 ? 0.1 + rand() * 0.02 : 0.002));
  metrics.frontend.error_rate = series(30, (m) => (m >= 5 ? 0.06 + rand() * 0.02 : 0.003));
  scenarios.push({
    id: "product-catalog-failure",
    alert: { title: "Frontend 5xx rate above 2%", service: "frontend", signal: "error_rate", severity: "P2", fired_at: iso(START + 7 * MIN), summary: "HTTP 5xx on frontend is 7% (threshold 2%), mostly /api/products/*." },
    flags: { ...flagsOff, productCatalogFailure: true },
    metrics,
    logs: [
      ...baseline(),
      ...errLogs("product-catalog", 5, 2, ["GetProduct id=OLJCESPC7Z failed: Error: Product Catalog Fail Feature Flag Enabled"]),
      ...errLogs("frontend", 5, 2, ["GET /api/products/OLJCESPC7Z 500 rpc error: code = Internal"]),
    ],
  });
}

// 5. Kafka queue problems (consumer lag).
{
  const metrics = baseMetrics();
  metrics.kafka.consumer_lag_orders = series(30, (m) => (m >= 6 ? (m - 6) * 850 + rand() * 100 : 5));
  metrics.accounting.p95_latency_ms = series(30, (m) => (m >= 6 ? 900 + rand() * 200 : 50));
  metrics["fraud-detection"].p95_latency_ms = series(30, (m) => (m >= 6 ? 850 + rand() * 200 : 45));
  scenarios.push({
    id: "kafka-queue-problems",
    alert: { title: "Consumer lag on orders topic above 5000", service: "accounting", signal: "consumer_lag", severity: "P3", fired_at: iso(START + 13 * MIN), summary: "Consumer group accounting lag on topic orders is 6,100 messages and rising." },
    flags: { ...flagsOff, kafkaQueueProblems: 100 },
    metrics,
    logs: [
      ...baseline(),
      ...errLogs("accounting", 6, 2, ["Slow processing: batch took 4120ms (orders)"]).map((l) => ({ ...l, level: "warn" })),
      ...errLogs("fraud-detection", 6, 2, ["Consumer poll exceeded 3000ms, falling behind on orders"]).map((l) => ({ ...l, level: "warn" })),
      ...errLogs("kafka", 6, 1, ["[Producer] high produce rate on topic orders: 1800 msg/s"]).map((l) => ({ ...l, level: "warn" })),
    ],
  });
}

// 6. Recommendation cache memory leak.
{
  const metrics = baseMetrics();
  metrics.recommendation.memory_mb = series(30, (m) => 200 + ((m * 37) % 480));
  metrics.recommendation.p95_latency_ms = series(30, (m) => 60 + ((m * 37) % 480) * 1.8);
  scenarios.push({
    id: "recommendation-memory-leak",
    alert: { title: "Recommendation p95 latency above 500ms", service: "recommendation", signal: "p95_latency_ms", severity: "P3", fired_at: iso(START + 12 * MIN), summary: "oteldemo.RecommendationService/ListRecommendations p95 is 870ms (threshold 500ms)." },
    flags: { ...flagsOff, recommendationCacheFailure: true },
    metrics,
    logs: [
      ...baseline(),
      ...[13, 26].map((m) => ({ ts: iso(START + m * MIN), service: "recommendation", level: "error", message: "Container recommendation terminated: OOMKilled (exit 137)" })),
      ...[13, 26].map((m) => ({ ts: iso(START + m * MIN + 5000), service: "recommendation", level: "info", message: "Starting server on port 9001" })),
      ...errLogs("recommendation", 3, 1, ["cache size is now 412000 entries"]).map((l) => ({ ...l, level: "warn" })),
    ],
  });
}

mkdirSync("data/snapshots", { recursive: true });
for (const s of scenarios) {
  s.logs.sort((a, b) => a.ts.localeCompare(b.ts));
  s.window = { start: iso(START), end: iso(START + 30 * MIN) };
  const { id, ...rest } = s;
  writeFileSync(`data/snapshots/${id}.json`, JSON.stringify({ id, ...rest }, null, 2) + "\n");
  console.log(`wrote data/snapshots/${id}.json (${s.logs.length} log lines)`);
}
