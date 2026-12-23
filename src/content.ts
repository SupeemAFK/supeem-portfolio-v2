import {
  siDotnet,
  siLinux,
  siGitlab,
  siGnubash,
  siUnity,
  siBlender,
  siGo,
  siKotlin,
  siTypescript,
  siPython,
  siReact,
  siNestjs,
  siNextdotjs,
  siPostgresql,
  siRedis,
  siApachekafka,
  siKubernetes,
  siDocker,
  siHelm,
  siGrafana,
  siPrometheus,
  siOpentelemetry,
} from "simple-icons";
const csharp = {
  title: "C#",
  path: "M12 0 22.4 6v12L12 24 1.6 18V6ZM13 8a5 5 0 1 0 0 8l-1.3-1.7a3 3 0 1 1 0-4.6Zm2 1-.3 2h-1.4v1h1.2l-.2 1h-1.2v1h1l-.2 1h1l.2-1h1.4l-.2 1h1l.2-1h1.3v-1h-1.1l.2-1h1.2v-1h-1l.3-2h-1l-.3 2h-1.4l.3-2Zm.5 3h1.4l-.2 1h-1.4Z",
};
export const stack = [
  ["Languages", [siGo, siKotlin, csharp, siTypescript, siPython]],
  ["Web & APIs", [siDotnet, siReact, siNextdotjs, siNestjs]],
  [
    "Data & messaging",
    [siPostgresql, siRedis, { ...siApachekafka, title: "Kafka" }],
  ],
  [
    "Infrastructure",
    [
      siKubernetes,
      siDocker,
      siHelm,
      siLinux,
      { ...siGnubash, title: "Shell" },
      { ...siGitlab, title: "GitLab CI" },
    ],
  ],
  ["Observability", [siPrometheus, siGrafana, siOpentelemetry]],
  ["Game development", [siUnity, siBlender]],
] as const;
export const jobs = [
  [
    "Agoda",
    "Software Engineer Intern, Infrastructure",
    "Aug 2026 – Present",
    [
      "Instrumented Go consumers that received about 19 billion Kafka messages in ten days. Separated processing errors from etcd flush failures in logs and metrics.",
      "Built a hostname lookup endpoint in Go that served roughly 195,000 requests in 30 days. Used exact, case-insensitive matching to avoid similar hostnames.",
      "Separated QA and production traffic in a Kubernetes inventory pipeline and built Grafana alerts for outages and stalled consumption.",
      "Configured HAProxy and Keepalived for an Elasticsearch migration and built read-only checks to compare clusters before cutover.",
    ],
  ],
  [
    "Agoda",
    "Software Engineer Intern, Full-Stack",
    "Jun – Aug 2026",
    [
      "Cut Kotlin service template validation time from 20 minutes to 8 by replacing FreeMarker generation with Copier.",
      "Compared the Kotlin template with our C# and ASP.NET service template and measured pipeline stability with scheduled GitLab CI runs.",
      "Added a sample controller, Swagger documentation, unit tests and integration tests for generated services.",
    ],
  ],
  [
    "Opsta",
    "DevOps Engineer Intern",
    "Dec 2025 – May 2026",
    [
      "Provisioned a seven-node RKE2 cluster on Proxmox and automated observability deployment with Helm and shell scripts.",
      "Migrated observability data and PostgreSQL backups to SeaweedFS. Replaced standalone services with Redis Sentinel and CloudNativePG.",
      "Deployed services on GCP and built CI/CD pipelines with GitHub Actions, GitLab CI and Jenkins.",
    ],
  ],
] as const;
export const projects = [
  [
    "ComCamp36",
    "Next.js / PostgreSQL",
    "I built a registration flow for 2,000+ users, from the database schema to the form. An OpenAPI client kept the frontend in sync with the NestJS API.",
    "cpe-kmutt-student/comcamp36",
  ],
  [
    "EduMotion",
    "WebRTC / FastAPI",
    "I built the live classroom interface and separated gesture analysis from the application API. Our team placed third at the 2025 National Software Contest.",
    "SupeemAFK/EdumotionMonorepo",
  ],
  [
    "Quevo",
    "Go / PostgreSQL",
    "Can one operator accidentally claim two tickets at once? In this queueing prototype I wrote a database integration test that races concurrent claims for the same operator.",
    "SupeemAFK/Quevo/blob/main/apps/api/internal/queue/operator_concurrency_integration_test.go",
  ],
];
export const games = [
  ["Seub", "A Unity game for browsers and Windows.", "seub"],
  ["A Memory Of Eidolon", "Published on itch.io.", "a-memory-of-eidolon"],
  ["Please Don't Melt", "Simulation game.", "please-dont-melt"],
  ["Swifting Blades", "Action game.", "swifting-blades"],
  [
    "CyberMod 2077",
    "A browser game I made in Unity for the CPE101 game jam.",
    "cybermod2077",
  ],
  [
    "Agent False Protocol",
    "A sci-fi action RPG with hack-and-slash combat.",
    "agent-false-protocol",
  ],
  [
    "The Alchemist’s Alchemy",
    "A survival puzzle adventure built around chemistry, made with Unity and Blender.",
    "the-alchemists-alchemy",
  ],
];
