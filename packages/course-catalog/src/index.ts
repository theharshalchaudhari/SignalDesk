export type CourseItem = {
  id: string;
  title: string;
  description: string;
  highlights: readonly string[];
  pricePaise: number;
  originalPricePaise: number;
  currency: "INR";
};

export const COURSE_CATALOG = [
  {
    id: "python-dev",
    title: "Python Development",
    description:
      "Learn Python from scratch — variables to OOP, file handling, automation, and basic data science projects.",
    highlights: [
      "Python Basics",
      "NumPy & Pandas",
      "OOP in Python",
      "File Handling",
      "Web Scraping",
    ],
    pricePaise: 100_000,
    originalPricePaise: 200_000,
    currency: "INR",
  },
  {
    id: "java",
    title: "Java",
    description:
      "Enterprise-grade object-oriented programming that powers Android apps, banking systems, e-commerce platforms and corporate software worldwide. Learn the language trusted by millions of developers.",
    highlights: [
      "Core Java",
      "OOP & Collections",
      "Exception Handling",
      "JDBC",
      "Spring Fundamentals",
    ],
    pricePaise: 100_000,
    originalPricePaise: 200_000,
    currency: "INR",
  },
  {
    id: "advance-excel",
    title: "Advance Excel",
    description:
      "Go beyond basic spreadsheets — learn powerful Excel functions, data analysis, automation with macros, dashboards and professional reporting that employers demand.",
    highlights: [
      "VLOOKUP / XLOOKUP",
      "Macros & VBA",
      "Charts & Dashboards",
      "Conditional Formatting",
    ],
    pricePaise: 100_000,
    originalPricePaise: 200_000,
    currency: "INR",
  },
  {
    id: "cyber-security",
    title: "Cyber Security",
    description:
      "Build practical skills in firewalls, security operations, and ethical hacking.",
    highlights: ["Firewalls", "SOC operations", "Ethical hacking"],
    pricePaise: 100_000,
    originalPricePaise: 200_000,
    currency: "INR",
  },
] as const satisfies readonly CourseItem[];

export function getCourseById(courseId: string): CourseItem | undefined {
  return COURSE_CATALOG.find((course) => course.id === courseId);
}
