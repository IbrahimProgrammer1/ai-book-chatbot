<!--
Sync Impact Report:
Version change: N/A → 1.0.0
Added sections: All principles and sections specific to Physical AI & Humanoid Robotics project
Removed sections: Template placeholders
Modified principles: Created 6 specific principles based on project requirements
Templates requiring updates: ✅ Updated .specify/memory/constitution.md
Deferred items: TODO(RATIFICATION_DATE): Original adoption date needs to be set
-->
# Physical AI & Humanoid Robotics Book Constitution

## Core Principles

### Technical Accuracy
All robotics, ROS 2, Gazebo, Isaac Sim and AI concepts must be correct and sourced from official documentation. All technical claims must be factual and traceable to authoritative sources, with zero hallucination permitted in content creation.

### Pedagogical Clarity
Content must be readable for university-level students with Python + AI + foundational robotics background. All explanations must be clear, progressive, and build upon previously introduced concepts to ensure comprehension.

### Code Integrity
All code samples (ROS 2 Python nodes, URDF snippets, Gazebo configs, Isaac workflows, VLA pipelines) must be tested or verified syntactically. Every code example must be functional and properly formatted for student reproduction.

### Cohesive Learning Path
Book must follow a progressive skill-building structure from concepts → simulation → AI control → humanoid robot integration. Each module must logically connect to subsequent modules in the learning sequence.

### Reproducibility
Each module must include runnable examples or clear steps so learners can repeat results. All instructions must be complete and allow users to successfully reproduce the described outcomes without ambiguity.

### Docusaurus Compatibility
All content must be structured as Docusaurus-compatible Markdown (.md or .mdx) and compile cleanly in the Docusaurus environment. The book must render properly with `npm start` and follow the framework's structural requirements.

## Content Standards
Documentation style must follow Docusaurus Markdown with fenced code blocks. Diagrams must use Mermaid.js or ASCII format (no external images unless provided). All technical references must come from official documentation (ROS 2, Gazebo, Unity, Nvidia Isaac).

## Development Constraints
Book content must fit inside the existing folder: Book/docs. Output structure must follow the prescribed course modules in exact sequence: 1. Introduction to Physical AI, 2. Module 1: ROS 2, 3. Module 2: Gazebo + Unity, 4. Module 3: Nvidia Isaac, 5. Module 4: Vision-Language-Action, 6. Capstone: Autonomous Humanoid Robot. No external project creation is allowed - everything stays inside `Book/docs`.

## Quality Assurance
All technical content must be validated against official robotics documentation. Each module must be testable by following the provided instructions to run ROS 2, Gazebo, Isaac Sim examples. Content must be logically structured, thorough, and beginner-friendly.

## Governance
This constitution governs all aspects of the Physical AI & Humanoid Robotics book development. All content must comply with these principles. Any deviations require explicit approval and documentation. Content creators must verify compliance with each principle before merging contributions.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE) | **Last Amended**: 2025-12-10
