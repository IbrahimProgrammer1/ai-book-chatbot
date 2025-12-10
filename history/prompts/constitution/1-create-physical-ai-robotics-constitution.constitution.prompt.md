---
id: 1
title: Create Physical AI Robotics Constitution
stage: constitution
date: 2025-12-10
surface: agent
model: claude-opus-4-5-20251101
feature: none
branch: master
user: Administrator
command: /sp.constitution
labels: ["constitution", "physical-ai", "robotics", "book"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/1-create-physical-ai-robotics-constitution.constitution.prompt.md
tests:
  - none
---

## Prompt

```text
Project: "Physical AI & Humanoid Robotics" — A full book authored inside a Docusaurus project (Book/docs)

Core Principles:
- Technical Accuracy: All robotics, ROS 2, Gazebo, Isaac Sim and AI concepts must be correct and sourced from official documentation.
- Pedagogical Clarity: Content must be readable for university-level students with Python + AI + foundational robotics background.
- Code Integrity: All code samples (ROS 2 Python nodes, URDF snippets, Gazebo configs, Isaac workflows, VLA pipelines) must be tested or verified syntactically.
- Cohesive Learning Path: Book must follow a progressive skill-building structure from concepts → simulation → AI control → humanoid robot integration.
- Reproducibility: Each module must include runnable examples or clear steps so learners can repeat results.

Key Standards:
- Documentation style: Docusaurus Markdown + fenced code blocks
- Diagram format: Mermaid.js or ASCII (no external images unless provided)
- References: Official docs preferred (ROS 2, Gazebo, Unity, Nvidia Isaac)
- Zero hallucination: All technical claims must be factual and traceable.

Constraints:
- Book must fit inside existing folder: Book/docs
- Output structure must follow course modules in this exact sequence:
  1. Introduction to Physical AI
  2. Module 1: ROS 2
  3. Module 2: Gazebo + Unity
  4. Module 3: Nvidia Isaac
  5. Module 4: Vision-Language-Action
  6. Capstone: Autonomous Humanoid Robot
- Format: Docusaurus-compatible Markdown (.md or .mdx)
- No external project creation — everything stays inside `Book/docs`

Success Criteria:
- Book compiles and renders cleanly in Docusaurus (`npm start`)
- Users can follow instructions to run ROS 2, Gazebo, Isaac Sim examples
- Technical accuracy validated against official robotics documentation
- Book is logically structured, thorough, and beginner-friendly
```

## Response snapshot

Created a comprehensive constitution file for the Physical AI & Humanoid Robotics book project, replacing all template placeholders with specific project requirements. The constitution includes 6 core principles (Technical Accuracy, Pedagogical Clarity, Code Integrity, Cohesive Learning Path, Reproducibility, Docusaurus Compatibility), content standards, development constraints, quality assurance requirements, and governance rules.

## Outcome

- ✅ Impact: Created project constitution that defines all core principles and requirements for the Physical AI & Humanoid Robotics book
- 🧪 Tests: No tests needed for constitution creation
- 📁 Files: Updated .specify/memory/constitution.md and created history/prompts/constitution/1-create-physical-ai-robotics-constitution.constitution.prompt.md
- 🔁 Next prompts: Ready to proceed with book content creation following the established constitution
- 🧠 Reflection: The constitution clearly defines the project's technical and pedagogical requirements, ensuring consistent development of the book content.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Begin creating book modules following the constitution requirements