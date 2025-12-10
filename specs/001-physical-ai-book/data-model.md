# Data Model: Physical AI & Humanoid Robotics Book

**Feature**: Physical AI & Humanoid Robotics Book
**Date**: 2025-12-10
**Branch**: 001-physical-ai-book
**Input**: Feature specification from `/specs/001-physical-ai-book/spec.md`

## Overview

This document defines the data models for the Physical AI & Humanoid Robotics book. Since this is primarily an educational content project, the "data" consists of content entities and their relationships that structure the learning experience.

## Content Entities

### 1. Module
**Description**: A major section of the book that covers a specific topic area

**Attributes**:
- `id`: Unique identifier (e.g., "module1-ros2", "module2-gazebo-unity")
- `title`: Display title of the module
- `description`: Brief overview of the module content
- `sequence`: Order in which the module appears (1-6)
- `estimated_duration`: Time required to complete the module (in hours)
- `prerequisites`: List of previous modules or concepts required
- `learning_objectives`: List of skills/knowledge students will gain

**Relationships**:
- Contains many `Chapter`
- Contains many `Exercise`
- Contains many `CodeExample`

### 2. Chapter
**Description**: A subsection within a module that covers specific concepts

**Attributes**:
- `id`: Unique identifier within the module
- `title`: Chapter title
- `content_type`: Type of content (conceptual, tutorial, reference)
- `word_count`: Approximate length in words
- `difficulty_level`: Beginner, Intermediate, Advanced
- `estimated_reading_time`: Time to read and understand (in minutes)

**Relationships**:
- Belongs to one `Module`
- Contains many `Section`
- Contains many `CodeExample`

### 3. Section
**Description**: A granular part of a chapter with specific focus

**Attributes**:
- `id`: Unique identifier within the chapter
- `title`: Section title
- `section_type`: Overview, Concepts, Tutorial, Example, Troubleshooting, Summary, Quiz
- `content`: The actual text content in Markdown format

**Relationships**:
- Belongs to one `Chapter`
- Contains many `CodeExample`
- Contains many `Diagram`

### 4. CodeExample
**Description**: A runnable code snippet that demonstrates concepts

**Attributes**:
- `id`: Unique identifier
- `title`: Brief description of the example
- `language`: Programming language or format (python, urdf, sdf, xml)
- `code`: The actual code content
- `file_path`: Where the code should be saved in the repository
- `execution_context`: How the code should be run (command to execute)
- `expected_output`: What the code should produce when run
- `validation_status`: Whether the code has been tested and verified

**Relationships**:
- Belongs to one `Section` or `Chapter`
- Belongs to one `Module`

### 5. Exercise
**Description**: A task for students to complete to reinforce learning

**Attributes**:
- `id`: Unique identifier
- `title`: Exercise title
- `type`: Quiz, Practical task, Project, Challenge
- `difficulty_level`: Beginner, Intermediate, Advanced
- `instructions`: Detailed steps for completing the exercise
- `expected_outcome`: What the student should achieve
- `solution`: Suggested solution (may be hidden initially)
- `estimated_completion_time`: Time to complete (in minutes)

**Relationships**:
- Belongs to one `Module`
- Optionally references one or more `CodeExample`

### 6. Diagram
**Description**: Visual representation of concepts, architecture, or processes

**Attributes**:
- `id`: Unique identifier
- `title`: Diagram title
- `type`: Mermaid, ASCII, Process flow, Architecture, Conceptual
- `description`: What the diagram illustrates
- `content`: The actual diagram code or text
- `placement_context`: Where in the content the diagram should appear

**Relationships**:
- Belongs to one `Section`

### 7. Assessment
**Description**: Evaluation mechanism to test student understanding

**Attributes**:
- `id`: Unique identifier
- `title`: Assessment title
- `type`: Quiz, Project evaluation, Practical exam
- `questions`: List of questions with answer choices
- `scoring_method`: How the assessment is scored
- `passing_threshold`: Minimum score required to pass

**Relationships**:
- Belongs to one `Module`
- Optionally references multiple `Section` for content coverage

## Content Validation Rules

### From Constitution Requirements

1. **Technical Accuracy Validation**:
   - All `CodeExample` must be verified against official documentation
   - Code syntax must be validated before inclusion
   - Technical claims must be traceable to authoritative sources

2. **Pedagogical Clarity Validation**:
   - Content difficulty must match target audience (university-level)
   - Concepts must build progressively from simple to complex
   - Prerequisites must be clearly identified and enforced

3. **Code Integrity Validation**:
   - All `CodeExample` must be syntactically correct
   - Code must be executable in the specified environment
   - Code must include proper error handling where appropriate

4. **Cohesive Learning Path Validation**:
   - Modules must follow the prescribed sequence
   - Each `Module` must connect logically to subsequent modules
   - Prerequisites must be satisfied before advanced topics

5. **Reproducibility Validation**:
   - All `CodeExample` must include clear execution instructions
   - Steps in `Exercise` must be complete and unambiguous
   - All examples must be independently testable

6. **Docusaurus Compatibility Validation**:
   - All content must be in valid Markdown format
   - File paths must be compatible with Docusaurus structure
   - Links between content must be valid

## State Transitions

### Content Creation Workflow
1. **Draft**: Content is being created, may contain placeholders
2. **Reviewed**: Content reviewed by subject matter expert
3. **Validated**: Code examples tested and verified
4. **Published**: Content is ready for student consumption

### Validation Requirements by State
- **Draft**: Basic content structure completed
- **Reviewed**: Technical accuracy verified against documentation
- **Validated**: Code examples tested and confirmed functional
- **Published**: All quality gates passed, ready for student use

## Relationships Summary

```
Module (1) --< Chapter (1) --< Section (1) --< CodeExample (*)
Module (1) --< Exercise (*)
Module (1) --< Assessment (*)
Section (1) --< Diagram (*)
Section (1) --< CodeExample (*)
Exercise (1) --< CodeExample (0..*)
```

## Validation Examples

### Module Validation
- Must have 1-6 sequence number
- Estimated duration must be between 5-20 hours
- Prerequisites must refer to existing modules or be "none"

### CodeExample Validation
- Language must be one of: python, urdf, sdf, xml, bash
- File path must be within Book/docs directory
- Execution context must be clearly specified
- Validation status must be "verified" before publication

### Exercise Validation
- Type must be one of: Quiz, Practical task, Project, Challenge
- Difficulty must match the parent section's difficulty
- Estimated time must be reasonable for the complexity