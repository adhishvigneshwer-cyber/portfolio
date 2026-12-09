-- Seed data for Adhish Vigneshwer Portfolio

INSERT INTO projects (
  slug, title, category, summary, description, technologies, features, github_url, live_url, image_url, featured, display_order
) VALUES
(
  'noiseguard-dashboard',
  'NoiseGuard Dashboard',
  'IoT and Embedded Systems',
  'Environmental noise-monitoring system with configurable decibel thresholds, duration-based detection, and Telegram alerts.',
  'An intelligent environmental noise-monitoring system designed to measure sound levels and identify prolonged noise pollution. The system uses configurable decibel thresholds and duration-based detection to reduce false alerts and provide timely notifications.',
  '["ESP32", "INMP441 Microphone", "IoT", "Telegram Bot", "Python"]'::jsonb,
  '[
    "Real-time noise monitoring.",
    "Decibel threshold configuration.",
    "Duration-based noise detection.",
    "Telegram notifications.",
    "Environmental noise tracking."
  ]'::jsonb,
  'https://github.com/adhishvigneshwer-cyber',
  NULL,
  '/assets/images/noiseguard-preview.svg',
  TRUE,
  1
),
(
  'furnishing-ar',
  'FurnishingAR',
  'Augmented Reality Application',
  'Smartphone AR home design system for visualizing and arranging virtual 3D furniture in real-world rooms.',
  'An Augmented Reality Home Design System that allows users to visualize and arrange virtual furniture in real-world environments using smartphone AR technology.',
  '["Unity", "AR Foundation", "Android", "3D Modelling"]'::jsonb,
  '[
    "Real-world furniture placement.",
    "Interactive 3D furniture visualization.",
    "AR-based room visualization.",
    "Real-time object positioning."
  ]'::jsonb,
  'https://github.com/adhishvigneshwer-cyber',
  NULL,
  '/assets/images/furnishingar-preview.svg',
  TRUE,
  2
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  summary = EXCLUDED.summary,
  description = EXCLUDED.description,
  technologies = EXCLUDED.technologies,
  features = EXCLUDED.features,
  github_url = EXCLUDED.github_url,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

INSERT INTO internships (
  id, organization, position, duration, domain, description, responsibilities, technologies, certificate_url, display_order
) VALUES (
  1,
  'Thiranex EduTech LLP',
  'Full Stack Development Intern',
  'December 2026 – January 2027',
  'Full Stack Development',
  'Full Stack Development internship focused on building responsive web interfaces, backend APIs, and database-driven application features.',
  '[
    "Developing responsive frontend interfaces using HTML, CSS, JavaScript, and React.",
    "Building and integrating backend RESTful endpoints with Node.js and databases.",
    "Collaborating on end-to-end feature implementation, testing, and version control using Git and GitHub."
  ]'::jsonb,
  '["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL", "MongoDB", "Git"]'::jsonb,
  NULL,
  1
)
ON CONFLICT (id) DO NOTHING;
