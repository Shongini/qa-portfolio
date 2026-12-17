import {
  Code,
  GitBranch,
  Database,
  Bot,
  Server,
  Wrench
} from "lucide-react";

export const techStackCategories = [
  {
    title: "Automation Testing",
    icon: Bot,
    items: ["Selenium", "Robot Framework", "Playwright"]
  },
  {
    title: "API Testing",
    icon: GitBranch,
    items: ["Postman", "SoapUI", "GraphQL"]
  },
  {
    title: "Programming & Scripting",
    icon: Code,
    items: ["Python", "Groovy", "SQL", "Bash / Linux CLI"]
  },
  {
    title: "Messaging & Data",
    icon: Database,
    items: ["SQL", "Kafka", "RabbitMQ", "ElasticSearch"]
  },
  {
    title: "CI/CD & QA Tools",
    icon: Wrench,
    items: ["Jenkins", "GitLab", "Jira", "Xray", "Confluence"]
  },
  {
    title: "Monitoring & Infrastructure",
    icon: Server,
    items: ["Kibana", "Grafana", "DevTools", "Kubernetes"]
  }
];

export const experience = [
  {
    company: "T-Mobile",
    role: "QA Engineer (Integration & API Validation)",
    period: "Sep 2024 - Present",
    highlights: [
      "Perform manual end-to-end testing of API integrations between internal systems.",
      "Create test scenarios from requirements and implementation documentation.",
      "Validate SOAP and REST services using SoapUI and verify data with SQL queries.",
      "Analyze logs and investigate issues using Linux commands and Kubernetes tools.",
      "Identify defects and collaborate with developers and analysts in Agile teams."
    ]
  },
  {
    company: "Comarch",
    role: "Junior Quality Assurance Engineer",
    period: "Aug 2022 - Aug 2024",
    highlights: [
      "Designed and executed manual test scenarios for web applications, including regression and integration testing.",
      "Prepared test cases based on business and technical requirements.",
      "Performed API testing using GraphQL and Postman.",
      "Developed automated GUI tests using Robot Framework and Selenium.",
      "Investigated issues with DevTools, Kibana, and Grafana, and tracked defects in Jira/Xray."
    ]
  },
  {
    company: "ZMR",
    role: "QA and Documentation Intern",
    period: "Apr 2022 - Jul 2022",
    highlights: [
      "Prepared technical and quality assurance documentation.",
      "Supported validation testing processes and quality checks.",
      "Performed measurements using diagnostic tools.",
      "Worked according to GMP standards and quality procedures."
    ]
  }
];

export const projects = [
  {
    title: "Wow---Memory-Test-Game",
    description: "JavaScript memory game inspired by Warcraft, focused on gameplay logic and interactive UI behavior.",
    github: "https://github.com/Shongini/Wow---Memory-Test-Game",
    demo: "https://github.com/Shongini/Wow---Memory-Test-Game"
  },
  {
    title: "Application-Testing---Comarch-Opaska-Zycia",
    description: "QA-focused project documenting testing approach and practical validation work for a real application context.",
    github: "https://github.com/Shongini/Application-Testing---Comarch-Opaska-Zycia",
    demo: "https://github.com/Shongini/Application-Testing---Comarch-Opaska-Zycia"
  },
  {
    title: "New-Years-Event",
    description: "Python project for managing event information and guest lists, showing practical scripting and data organization.",
    github: "https://github.com/Shongini/New-Years-Event",
    demo: "https://github.com/Shongini/New-Years-Event"
  }
];
