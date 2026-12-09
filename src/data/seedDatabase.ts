export const SEED_DATABASE_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department TEXT NOT NULL,
  country TEXT NOT NULL,
  tier TEXT NOT NULL,
  signup_date TEXT NOT NULL
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit_price REAL NOT NULL,
  unit_cost REAL NOT NULL,
  stock_qty INTEGER NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  total_amount REAL NOT NULL,
  status TEXT NOT NULL,
  order_date TEXT NOT NULL
);

CREATE TABLE assets (
  id INTEGER PRIMARY KEY,
  asset_tag TEXT UNIQUE NOT NULL,
  device_name TEXT NOT NULL,
  category TEXT NOT NULL,
  assigned_user_id INTEGER REFERENCES users(id),
  purchase_cost REAL NOT NULL,
  status TEXT NOT NULL,
  warranty_expiry TEXT NOT NULL
);

INSERT INTO users (id, full_name, email, department, country, tier, signup_date) VALUES
  (1, 'Elena Rostova', 'elena@acme.io', 'Engineering', 'US', 'Enterprise', '2025-01-12'),
  (2, 'Marcus Vance', 'marcus@acme.io', 'Product', 'UK', 'Pro', '2025-02-03'),
  (3, 'Aisha Patel', 'aisha@acme.io', 'Engineering', 'SG', 'Enterprise', '2025-02-19'),
  (4, 'Liam OConnor', 'liam@acme.io', 'Sales', 'IE', 'Pro', '2025-03-08'),
  (5, 'Sofia Chen', 'sofia@acme.io', 'Data Science', 'US', 'Enterprise', '2025-03-21'),
  (6, 'Noah Takahashi', 'noah@acme.io', 'Security', 'JP', 'Enterprise', '2025-04-04'),
  (7, 'Chloe Dubois', 'chloe@acme.io', 'Marketing', 'FR', 'Starter', '2025-04-17'),
  (8, 'Mateo Silva', 'mateo@acme.io', 'Engineering', 'BR', 'Pro', '2025-05-09'),
  (9, 'Hannah Weber', 'hannah@acme.io', 'Operations', 'DE', 'Enterprise', '2025-05-28'),
  (10, 'Daniel Kim', 'daniel@acme.io', 'Data Science', 'KR', 'Pro', '2025-06-14'),
  (11, 'Priya Nair', 'priya@acme.io', 'Security', 'SG', 'Enterprise', '2025-07-02'),
  (12, 'Lucas Lindqvist', 'lucas@acme.io', 'Product', 'SE', 'Starter', '2025-07-19');

INSERT INTO products (id, sku, name, category, unit_price, unit_cost, stock_qty) VALUES
  (1, 'CLD-GPU-01', 'Dedicated H100 Compute Node', 'Cloud Compute', 2400.00, 1450.00, 18),
  (2, 'CLD-K8S-02', 'Managed Kubernetes Cluster', 'Cloud Compute', 680.00, 310.00, 95),
  (3, 'SEC-SSO-03', 'Enterprise SAML SSO Add-on', 'Security', 450.00, 90.00, 500),
  (4, 'SEC-AUD-04', 'SOC2 Continuous Audit Pack', 'Security', 890.00, 240.00, 200),
  (5, 'AI-VEC-05', 'Managed Vector DB (100M)', 'AI Platform', 1150.00, 520.00, 42),
  (6, 'AI-AGT-06', 'Autonomous Agent Seats (10x)', 'AI Platform', 950.00, 290.00, 120),
  (7, 'HW-MBP-07', 'MacBook Pro 16 M4 Max', 'Hardware', 3499.00, 2850.00, 11),
  (8, 'HW-MON-08', 'ProDisplay 5K Studio Monitor', 'Hardware', 1599.00, 1180.00, 19),
  (9, 'OBS-LOG-09', 'Log Telemetry Pipeline (5TB)', 'Observability', 540.00, 210.00, 300),
  (10, 'OBS-APM-10', 'Distributed Tracing Suite', 'Observability', 720.00, 260.00, 150);

INSERT INTO orders (id, user_id, product_id, quantity, total_amount, status, order_date) VALUES
  (1001, 1, 1, 2, 4800.00, 'completed', '2026-01-08'),
  (1002, 3, 5, 1, 1150.00, 'completed', '2026-01-14'),
  (1003, 5, 6, 2, 1900.00, 'completed', '2026-01-22'),
  (1004, 2, 2, 1, 680.00, 'completed', '2026-01-29'),
  (1005, 6, 4, 2, 1780.00, 'completed', '2026-02-05'),
  (1006, 1, 3, 1, 450.00, 'completed', '2026-02-11'),
  (1007, 9, 7, 2, 6998.00, 'completed', '2026-02-18'),
  (1008, 4, 9, 3, 1620.00, 'completed', '2026-02-24'),
  (1009, 11, 4, 1, 890.00, 'completed', '2026-03-03'),
  (1010, 3, 1, 1, 2400.00, 'completed', '2026-03-09'),
  (1011, 8, 2, 2, 1360.00, 'completed', '2026-03-15'),
  (1012, 10, 5, 2, 2300.00, 'completed', '2026-03-21'),
  (1013, 7, 9, 1, 540.00, 'refunded', '2026-03-27'),
  (1014, 5, 1, 3, 7200.00, 'completed', '2026-04-04'),
  (1015, 6, 3, 2, 900.00, 'completed', '2026-04-11'),
  (1016, 1, 10, 2, 1440.00, 'completed', '2026-04-19'),
  (1017, 9, 8, 3, 4797.00, 'completed', '2026-04-25'),
  (1018, 11, 6, 2, 1900.00, 'completed', '2026-05-03'),
  (1019, 12, 2, 1, 680.00, 'pending', '2026-05-10'),
  (1020, 3, 5, 3, 3450.00, 'completed', '2026-05-16'),
  (1021, 10, 6, 3, 2850.00, 'completed', '2026-05-23'),
  (1022, 4, 10, 2, 1440.00, 'completed', '2026-05-29'),
  (1023, 1, 1, 2, 4800.00, 'completed', '2026-06-05'),
  (1024, 5, 5, 2, 2300.00, 'completed', '2026-06-12'),
  (1025, 6, 4, 3, 2670.00, 'completed', '2026-06-18'),
  (1026, 8, 7, 1, 3499.00, 'completed', '2026-06-24'),
  (1027, 9, 10, 4, 2880.00, 'completed', '2026-07-04'),
  (1028, 3, 6, 4, 3800.00, 'completed', '2026-07-12'),
  (1029, 11, 1, 2, 4800.00, 'completed', '2026-07-19'),
  (1030, 2, 8, 2, 3198.00, 'pending', '2026-07-26');

INSERT INTO assets (id, asset_tag, device_name, category, assigned_user_id, purchase_cost, status, warranty_expiry) VALUES
  (1, 'IT-LAP-001', 'MacBook Pro 16 M4 Max', 'Laptop', 1, 3499.00, 'active', '2028-01-15'),
  (2, 'IT-LAP-002', 'MacBook Pro 14 M4 Pro', 'Laptop', 2, 2499.00, 'active', '2027-02-10'),
  (3, 'IT-LAP-003', 'ThinkPad X1 Carbon Gen 12', 'Laptop', 3, 2150.00, 'active', '2026-12-30'),
  (4, 'IT-LAP-004', 'MacBook Pro 16 M3 Max', 'Laptop', 5, 3299.00, 'active', '2027-03-20'),
  (5, 'IT-SRV-005', 'Edge Inference Rack Node A', 'Server', 6, 12800.00, 'active', '2028-06-01'),
  (6, 'IT-SRV-006', 'Edge Inference Rack Node B', 'Server', 11, 12800.00, 'maintenance', '2028-06-01'),
  (7, 'IT-MON-007', 'Studio Display 27 5K', 'Monitor', 1, 1599.00, 'active', '2027-01-15'),
  (8, 'IT-MON-008', 'Dell UltraSharp 38 Curved', 'Monitor', 8, 1290.00, 'active', '2026-11-01'),
  (9, 'IT-NET-009', 'Ubiquiti Enterprise Switch 48', 'Network', 9, 1850.00, 'active', '2027-09-12'),
  (10, 'IT-SEC-010', 'YubiKey 5C FIPS Pack (20x)', 'Security Key', 6, 1400.00, 'active', '2029-04-01'),
  (11, 'IT-LAP-011', 'MacBook Air M3 15', 'Laptop', 7, 1699.00, 'in_stock', '2027-05-10'),
  (12, 'IT-LAP-012', 'Framework 16 Developer Edition', 'Laptop', 10, 2350.00, 'active', '2027-06-14');
`;

export interface QueryPreset {
  id: string;
  title: string;
  tag: string;
  description: string;
  sql: string;
  defaultView?: "table" | "chart";
}

export const QUERY_PRESETS: QueryPreset[] = [
  {
    id: "revenue-by-category",
    title: "Revenue & Profit by Category",
    tag: "JOIN + GROUP BY",
    description: "Joins completed orders with product pricing to calculate revenue and gross profit.",
    defaultView: "chart",
    sql: `SELECT
  p.category,
  COUNT(o.id) AS order_count,
  ROUND(SUM(o.total_amount), 2) AS revenue_usd,
  ROUND(SUM((p.unit_price - p.unit_cost) * o.quantity), 2) AS gross_profit_usd
FROM orders o
JOIN products p ON o.product_id = p.id
WHERE o.status = 'completed'
GROUP BY p.category
ORDER BY revenue_usd DESC;`,
  },
  {
    id: "monthly-running-total",
    title: "Monthly Sales + Cumulative Total",
    tag: "Window Function",
    description: "Uses a CTE and SQLite window function SUM() OVER() to chart monthly growth.",
    defaultView: "chart",
    sql: `WITH monthly AS (
  SELECT
    SUBSTR(order_date, 1, 7) AS month,
    COUNT(*) AS orders,
    ROUND(SUM(total_amount), 2) AS monthly_revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY SUBSTR(order_date, 1, 7)
)
SELECT
  month,
  orders,
  monthly_revenue,
  ROUND(SUM(monthly_revenue) OVER (ORDER BY month), 2) AS cumulative_revenue
FROM monthly
ORDER BY month;`,
  },
  {
    id: "top-customers",
    title: "Top Enterprise & Pro Customers",
    tag: "JOIN + HAVING",
    description: "Ranks customers by lifetime spend and average order value.",
    defaultView: "table",
    sql: `SELECT
  u.full_name,
  u.department,
  u.country,
  u.tier,
  COUNT(o.id) AS completed_orders,
  ROUND(SUM(o.total_amount), 2) AS lifetime_spend,
  ROUND(AVG(o.total_amount), 2) AS avg_order_value
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE o.status = 'completed'
GROUP BY u.id
HAVING lifetime_spend >= 2000
ORDER BY lifetime_spend DESC;`,
  },
  {
    id: "it-asset-audit",
    title: "IT Hardware Inventory & Custodians",
    tag: "LEFT JOIN",
    description: "Audits IT hardware assets, assigned owners, departments, and warranty dates.",
    defaultView: "table",
    sql: `SELECT
  a.asset_tag,
  a.device_name,
  a.category,
  a.status,
  COALESCE(u.full_name, 'Unassigned') AS custodian,
  COALESCE(u.department, 'IT Pool') AS department,
  a.purchase_cost,
  a.warranty_expiry
FROM assets a
LEFT JOIN users u ON a.assigned_user_id = u.id
ORDER BY a.purchase_cost DESC;`,
  },
  {
    id: "department-spend",
    title: "Spend by Department",
    tag: "Analytics",
    description: "Aggregates software, cloud, and hardware orders across departments.",
    defaultView: "chart",
    sql: `SELECT
  u.department,
  COUNT(DISTINCT u.id) AS active_buyers,
  COUNT(o.id) AS total_orders,
  ROUND(SUM(o.total_amount), 2) AS total_spend
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE o.status = 'completed'
GROUP BY u.department
ORDER BY total_spend DESC;`,
  },
  {
    id: "ddl-playground",
    title: "Create Custom Table (Writable DB)",
    tag: "DDL / DML",
    description: "Demonstrates full in-browser SQLite write support and live schema refresh.",
    defaultView: "table",
    sql: `CREATE TABLE IF NOT EXISTS incident_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service TEXT NOT NULL,
  severity TEXT NOT NULL,
  summary TEXT NOT NULL
);

INSERT INTO incident_notes (service, severity, summary)
VALUES ('api-gateway', 'P2', 'Elevated p95 latency mitigated via cache warm-up');

SELECT * FROM incident_notes;`,
  },
];
