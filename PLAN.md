# vedu-stuffs — Product & Engineering Plan

> **A web-first toolkit that helps external AI systems understand and produce better Vietnamese mathematics teaching materials.**
>
> vedu-stuffs does not provide, host, or integrate an AI model. Teachers use the AI services and accounts they already have. The website provides reliable educational knowledge, current regulatory documents, reusable templates, prompts, portable skills, and exportable resources.

## 1. Product vision

vedu-stuffs is a resource and workflow-support website for Vietnamese mathematics teachers in lower-secondary and upper-secondary education (Grades 6–12).

Its purpose is to help teachers use the AI tools they already prefer—such as ChatGPT, Gemini, Claude, or other compatible systems—more effectively when preparing teaching materials.

The platform does not generate lesson plans by calling an AI API. Instead, it gives teachers the materials they need to guide an external AI:

- verified and organized educational regulations and official documents;
- curriculum knowledge structured by grade, topic, lesson, and learning outcome;
- lesson-plan templates and other teaching-document templates;
- prompts and prompt-building tools;
- portable Agent Skills and reference packages where supported;
- mathematical and pedagogical checklists;
- downloadable DOCX, PDF, LaTeX, and Markdown resources.

The central idea is:

**vedu-stuffs teaches other AI systems how to help with Vietnamese mathematics education.**

It should be as convenient as a reference website, as reusable as a template library, and as portable as a well-organized collection of AI instructions.

### Example user workflow

1. A teacher opens vedu-stuffs in a browser.
2. They browse to Grade 10 → Functions → Quadratic functions.
3. They choose a lesson-plan template, or keep using a template supplied by their school.
4. They select the relevant teaching requirements and regulatory references.
5. vedu-stuffs builds a prompt or resource package containing the instructions and references needed for the task.
6. The teacher copies the prompt and/or downloads the package.
7. They open their preferred AI website and provide the prompt, textbook, and relevant files themselves.
8. The AI produces a draft. The teacher reviews it and uses the selected DOCX template to finish the document.

No vedu-stuffs AI account, model subscription, API key, or API billing is required.

## 2. Product positioning and boundaries

### 2.1 What vedu-stuffs is

- A curated knowledge base for Vietnamese mathematics teaching.
- A searchable registry of official documents and regulatory references.
- A library of reusable lesson-plan and teaching-document templates.
- A prompt and instruction builder for external AI systems.
- A publisher of portable Agent Skills and AI-readable reference packages.
- A collection of mathematical teaching resources and lightweight browser tools.

### 2.2 What vedu-stuffs is not

- It is not an AI chatbot.
- It does not call OpenAI, Google, Anthropic, or other model APIs.
- It does not require users to connect an AI account.
- It does not store or manage users' AI provider credentials.
- It does not promise that every AI platform supports every skill format or workflow.
- It is not an LMS, school administration system, or student information system.

### 2.3 The division of responsibility

| Responsibility | vedu-stuffs | External AI | Teacher |
|---|---|---|---|
| Organize official documents | Primary | Can interpret supplied sources | Checks applicability |
| Maintain curriculum references | Primary | Uses supplied context | Confirms lesson context |
| Provide templates | Primary | Can fill or adapt them | Chooses and edits |
| Build task instructions | Primary | Follows instructions as well as it can | Specifies the task |
| Generate lesson content | Provides guidance only | Primary | Reviews and approves |
| Mathematical correctness | Provides checks and references | Must reason and calculate | Final responsibility |
| Regulatory compliance | Provides traceable sources | Must not be treated as authority | Final responsibility |

The website should make this boundary explicit in its interface and documentation.

## 3. Target users and scope

### Initial audience

- Vietnamese lower-secondary and upper-secondary mathematics teachers.
- Mathematics teacher-training students and pre-service teachers.
- Mathematics education lecturers and mentors who prepare or review teaching materials.

### Initial subject and grade scope

- Mathematics, Grades 6–12.
- Vietnam's 2018 General Education Curriculum (GDPT 2018).
- Textbook series: Kết nối tri thức với cuộc sống, used nationwide from the 2026-2027 school year (Decision 3588/QĐ-BGDĐT, 26 December 2025). Other series stay possible as free text.

### Initial resource scope

- Lesson plans for new lessons, practice, review, and assessment.
- Teaching plans and topic-based plans.
- Mathematics worksheets and exercise sets.
- Assessment matrices, specifications, and tests.
- STEM and mathematical modelling activities.
- Classroom activities, projects, and differentiated learning materials.
- Teaching slides and supporting handouts as later extensions.

### Output priority

1. **DOCX** — primary editable document format.
2. **PDF** — convenient preview and distribution format.
3. **Markdown** — portable prompts, instructions, and knowledge resources.
4. **LaTeX** — secondary format for users who need precise mathematical typesetting.

### Out of scope for the first release

- Primary-school education.
- Subjects other than Mathematics.
- AI model hosting or API-based content generation.
- A complete LMS or school management platform.
- Automated claims that a generated lesson plan is legally compliant without teacher review.

## 4. Core product principles

1. **AI-provider independent:** users choose and operate their own AI service.
2. **Web-first:** core browsing, selection, copying, and downloading work in a browser.
3. **No API dependency:** no model API keys, provider billing, or AI account connection.
4. **Regulations are dynamic:** official documents must be versioned, traceable, and maintainable.
5. **Templates are reusable:** template structure should remain independent from changing regulatory documents wherever possible.
6. **One source of truth:** a single maintained resource should feed the website, prompts, skill packages, and downloads.
7. **Portable by design:** provide ordinary files and formats that users can take to different AI systems.
8. **Curriculum-grounded:** distinguish official learning requirements, textbook content, pedagogical recommendations, and optional suggestions.
9. **Mathematical reliability:** include checks for definitions, calculations, proofs, graphs, diagrams, and answer keys.
10. **Human responsibility:** AI output is a draft; teachers make the final pedagogical and professional decisions.
11. **Transparent provenance:** show where a requirement or recommendation comes from and when it was last checked.
12. **Minimalist usability:** prioritize fast navigation, clear typography, readable previews, and low-friction downloads.

## 5. Main product modules

### 5.1 Document Registry — official documents and regulations

This is one of the most important modules.

Official documents can be amended, replaced, partially superseded, or become ineffective. They must not be hard-coded into individual templates or prompts. Instead, vedu-stuffs should maintain a central registry.

Each document record should support:

| Field | Description |
|---|---|
| Document ID | Internal stable identifier |
| Document number | Official number and symbol |
| Title | Full official title |
| Issuing authority | Ministry, department, or other authority |
| Issue date | Date of issuance |
| Effective date | Date it takes effect, when applicable |
| Expiry/termination date | When it ceases to be effective, if known |
| Status | Effective, expired, replaced, partially replaced, draft, under verification |
| Replaces / replaced by | Relationship to other documents |
| Amends | Documents or provisions amended by this document |
| Scope | Education level, subject, activity, or applicable context |
| Official source | Official URL or source record |
| Attached files | Original PDF or other official files |
| Last verified | Date and person/editor who checked the record |
| Notes | Editorial explanation and caveats |

#### Separate the source from the interpretation

Every important document should be represented in three layers:

1. **Original source:** the official PDF, webpage, or publication.
2. **Human-readable summary:** a concise explanation of the document's relevant content.
3. **Operational requirements:** structured rules that can be referenced by templates, prompts, and skills.

The summary and operational requirements must not be presented as the official text. They are editorial aids and should link back to the source.

#### Document relationships and status

The registry should represent relationships such as:

- replaces;
- is replaced by;
- amends;
- partially amends;
- provides implementation guidance for;
- is related to.

A document should not be marked as currently effective solely because it is the newest item in the database. Status must be verified against authoritative sources.

#### Change-impact tracking

When a document is added or updated, editors should be able to identify related resources:

- templates that cite it;
- prompts that include it;
- skills that refer to it;
- guidance pages that explain it;
- curriculum or assessment resources that may be affected.

This makes it possible to review affected resources without manually searching the entire website.

#### Editorial safeguards

- Display the source and last-verified date.
- Distinguish confirmed legal status from status that is still being checked.
- Never silently overwrite the historical record of an earlier document.
- Keep archived versions available for historical reference, clearly labelled.
- Do not let an AI-generated summary replace the official source.
- Provide a correction/report mechanism for users.

### 5.2 Curriculum Navigator — mathematics curriculum knowledge

The Curriculum Navigator organizes mathematics learning content for Grades 6–12.

Suggested hierarchy:

```text
Grade
└── Textbook series
    └── Semester / Part
        └── Chapter / Topic
            └── Lesson
                ├── Learning requirements
                ├── Key concepts
                ├── Prerequisite knowledge
                ├── Common misconceptions
                ├── Suggested activities
                ├── Practice and assessment ideas
                └── Related resources
```

Each lesson record should distinguish:

- curriculum-level requirements;
- textbook-specific content and page references;
- editorial teaching suggestions;
- optional enrichment or extension material.

The curriculum database should not imply that a textbook's organization is identical to the official curriculum structure. Links between curriculum outcomes and textbook lessons should be explicit.

### 5.3 Template Library — stable, reusable document templates

Templates should be treated as reusable assets rather than fragments embedded inside prompts.

The library should initially focus on:

- lesson plans for new lessons;
- practice and review lessons;
- assessment lessons;
- topic-based teaching plans;
- specialized-topic lesson plans;
- STEM and modelling lessons;
- worksheets and exercise sets;
- tests and assessment documents.

Each template entry should include:

1. Name and short description.
2. Intended use and audience.
3. Preview.
4. Downloadable source file, preferably DOCX.
5. Optional LaTeX or Markdown source.
6. Section structure and explanation.
7. Required and optional fields.
8. Instructions for filling the template with an external AI.
9. Related regulatory documents, where relevant.
10. Version and change history.

#### Template independence

A template's layout and structural design should be independent from a particular regulation wherever possible.

For example, a lesson-plan template may retain the same sections while its accompanying guidance is updated when an official document changes. If a regulatory change genuinely requires a structural change, publish a new template version and explain the difference.

#### User customization

The platform should support a practical level of customization:

- select or deselect optional sections;
- reorder sections when appropriate;
- choose between compact and detailed variants;
- customize school or teacher information fields;
- choose DOCX or other available output formats;
- save a personal configuration locally or in an optional user account, if accounts are later introduced.

The first version does not need a full visual document editor. A structured template configurator is sufficient.

### 5.4 Prompt Builder — compose task-specific AI instructions

The Prompt Builder turns selected resources into a clear instruction package for an external AI.

Possible inputs:

- grade;
- textbook series;
- chapter and lesson;
- lesson type;
- selected template;
- relevant official documents;
- desired teaching methods;
- lesson duration;
- class characteristics;
- output format;
- additional teacher instructions.

Possible outputs:

- a ready-to-copy prompt;
- a Markdown instruction file;
- a ZIP package containing the prompt, references, and selected template;
- a platform-oriented instruction variant where useful.

The Prompt Builder should not call an AI model. It assembles content from maintained resources and user selections.

#### Prompt structure

A generated prompt should clearly distinguish:

1. Role and task.
2. Context and intended audience.
3. Supplied source files and their priority.
4. Curriculum requirements.
5. Regulatory references and their limitations.
6. Selected template and formatting requirements.
7. Mathematical and pedagogical quality criteria.
8. Expected output and file-format instructions.
9. Uncertainty-handling rules.
10. A final self-review checklist.

#### Source-priority guidance

Prompts should tell external AI systems how to resolve conflicting information. A typical priority order may be:

1. Explicit instructions from the teacher for the current task.
2. Applicable official curriculum and regulatory sources.
3. The teacher-provided textbook and supporting materials.
4. The selected vedu-stuffs template and guidance.
5. General pedagogical suggestions.

This hierarchy must be adapted when a specific task has a different legitimate source hierarchy. The prompt should instruct the AI to flag conflicts rather than invent a resolution.

### 5.5 Skills Library — portable AI instructions

vedu-stuffs should maintain reusable skills as modular instruction packages.

Potential skills:

- `vietmath-router` — identify the task and recommend the appropriate workflow.
- `textbook-analyzer` — extract and organize lesson information from teacher-provided textbooks.
- `curriculum-mapper` — relate lesson content to curriculum requirements.
- `math-lesson-planner` — structure mathematics lesson plans.
- `math-assessment` — prepare assessment activities, questions, and rubrics.
- `math-differentiation` — adapt activities for different learner needs.
- `math-worksheet-builder` — prepare worksheets and exercise sets.
- `math-content-reviewer` — check mathematical and pedagogical content.
- `vietmath-document-formatting` — apply selected document structures and formatting rules.

Each skill should have:

- a concise `SKILL.md`;
- a clear purpose and activation description;
- explicit inputs and outputs;
- a step-by-step workflow;
- relevant references loaded only when needed;
- examples;
- quality checks;
- version information.

Skills should reference the Document Registry and knowledge resources by stable identifiers or packaged reference files, not duplicate long regulatory texts unnecessarily.

#### Portability

The same source skill should be exportable into suitable formats for different environments. Platform-specific packaging may differ.

The website must explain that support varies: some AI products support skills or uploaded instruction files, while others work best with copied prompts and attached references. vedu-stuffs should never imply that a feature is universally supported.

### 5.6 Mathematical and pedagogical resources

This module provides reusable reference material, including:

- mathematical notation and terminology in Vietnamese;
- common misconceptions by topic;
- mathematical representations and diagram guidance;
- problem-solving and inquiry-based teaching strategies;
- differentiated learning approaches;
- assessment design;
- mathematical modelling and STEM activities;
- technology-supported teaching examples.

Resources should be organized by grade and topic where possible, and should clearly identify whether they are official requirements, research-informed recommendations, or editorial suggestions.

### 5.7 Lightweight mathematics tools

Potential browser-based tools can support the teaching workflow without requiring an AI integration:

- equation and mathematical notation helpers;
- LaTeX-to-preview tools;
- graphing and function exploration links or embeds;
- geometry and diagram resources;
- worksheet layout helpers;
- question and exercise formatters;
- document checklists.

These tools should be added only when they solve a concrete teacher problem. They should not distract from the core resource library.

## 6. Website experience and information architecture

The website should take inspiration from the clean, compact, resource-oriented experience of the existing `LaTeX-n-stuffs` project.

The goal is not to copy its exact implementation, but to reuse proven interaction patterns:

- a clear sidebar and searchable navigation;
- categorized reference pages;
- readable content with restrained visual styling;
- preview and source panels;
- copy and download actions;
- reusable templates;
- downloadable skill packages;
- deep links to specific resources;
- responsive mobile navigation;
- keyboard-friendly interactions.

### Suggested main navigation

1. **Home** — overview, recently updated resources, quick actions.
2. **Curriculum** — Grades 6–12, topics, lessons, learning requirements.
3. **Official Documents** — searchable Document Registry.
4. **Templates** — lesson plans and teaching-document templates.
5. **AI Prompts** — prompt library and Prompt Builder.
6. **AI Skills** — portable skills and downloadable packages.
7. **Math Resources** — mathematical and pedagogical reference materials.
8. **Tools** — lightweight utilities.
9. **Changelog** — updates to documents, templates, skills, and resources.

### Example resource page

A lesson page might contain:

- lesson title and curriculum location;
- relevant learning requirements;
- textbook references for supported textbook series;
- prerequisite knowledge;
- common misconceptions;
- suggested activities;
- related official documents;
- recommended templates;
- relevant skills;
- a button to build a prompt for this lesson.

### Example official-document page

A document page might contain:

- official title and number;
- issuing authority;
- effective status and last verification date;
- official source and downloadable original;
- summary;
- structured operational requirements;
- related or superseding documents;
- templates, prompts, and skills that reference it;
- change history.

### Example template page

A template page might contain:

- live or static preview;
- intended use;
- section-by-section explanation;
- available variants;
- linked guidance and documents;
- download DOCX;
- copy the AI instruction for filling the template;
- download a package containing the template and prompt.

## 7. Single source of truth and content architecture

A core architectural requirement is to avoid maintaining the same information manually in several places.

Use structured source data to generate:

- website pages;
- prompt fragments;
- skill reference files;
- downloadable Markdown;
- document indexes;
- template metadata;
- change-impact reports.

### Suggested content model

| Entity | Purpose |
|---|---|
| `OfficialDocument` | Metadata, status, source, and relationships for an official document |
| `DocumentProvision` | A structured requirement or relevant excerpt linked to a document |
| `CurriculumOutcome` | A curriculum learning requirement |
| `CurriculumTopic` | Grade/topic/lesson hierarchy |
| `TextbookReference` | Textbook series, edition, page, and lesson mapping |
| `Template` | Template metadata, files, structure, and version |
| `Prompt` | Reusable prompt definition and variables |
| `Skill` | Skill metadata, source files, references, and version |
| `Resource` | Pedagogical or mathematical reference content |
| `CrossReference` | Links between documents, curriculum, templates, prompts, skills, and resources |
| `ChangeRecord` | Editorial history and change-impact notes |

### Stable identifiers

Use stable internal identifiers for documents, templates, skills, and curriculum records. Titles and filenames may change; identifiers should not.

This enables references such as:

```yaml
template_id: lesson-plan-standard-v1
related_documents:
  - document_id: vietnam-education-guidance-example
related_skills:
  - skill_id: math-lesson-planner
```

The example identifiers above are illustrative, not actual official document identifiers.

### Versioning strategy

Version independently:

- official-document records;
- editorial summaries and operational requirements;
- templates;
- skills;
- prompts;
- curriculum mappings.

A change to one item should not silently overwrite another item's history.

## 8. Export and distribution formats

The platform should make resources easy to take elsewhere.

### Primary exports

- DOCX templates.
- PDF originals and previews.
- Markdown prompts and reference documents.
- ZIP packages containing selected resources.
- Agent Skill packages for compatible environments.

### Secondary exports

- LaTeX source files.
- JSON or YAML data for structured resource exchange.
- Printable checklists and quick-reference sheets.

### Resource package design

A package for a lesson might contain:

```text
vietmath-grade10-quadratic-functions/
├── README.md
├── prompt.md
├── curriculum-context.md
├── relevant-regulations/
│   ├── document-summary.md
│   └── source-links.md
├── template/
│   └── lesson-plan.docx
├── references/
│   ├── mathematical-notes.md
│   └── teaching-guidance.md
└── review-checklist.md
```

Only include files selected or needed for the task. Do not automatically bundle every document or every skill.

### Freshness information

Every generated package should include:

- package creation date;
- resource versions;
- document last-verified dates;
- source links;
- a notice that the teacher should verify current applicability before formal use.

## 9. Technical direction

The project can begin as a static or mostly static website, with a small content-management workflow added when editorial maintenance becomes difficult.

### Frontend

Possible direction:

- TypeScript;
- React or a static-site-friendly framework;
- responsive component system;
- client-side search for a small initial dataset;
- generated search index for larger datasets;
- accessible keyboard navigation;
- theme support;
- client-side ZIP generation where practical.

The exact framework should be selected after reviewing the existing `LaTeX-n-stuffs` codebase and the expected content-management workflow.

### Content source

Keep canonical content in structured, reviewable files where practical:

- Markdown for prose and instructions;
- YAML or JSON for metadata and relationships;
- DOCX/PDF/LaTeX assets for templates and source documents;
- `SKILL.md` and skill reference files for portable skills.

A build process can validate references and generate the website's data files and downloadable packages.

### Backend

A backend is not required for AI inference because the platform performs no AI inference.

A backend or content-management service may eventually be useful for:

- editor authentication;
- document uploads and review;
- content approval workflows;
- user-created private template configurations;
- feedback and issue reporting;
- analytics that respect user privacy.

Do not introduce a database or complex backend before the editorial workflow requires it. A repository-backed content system may be sufficient for the first release.

### Search

Search should cover:

- document number and title;
- grade and topic;
- textbook series;
- template name and type;
- skill and prompt names;
- mathematical keywords.

Filters should support grade, resource type, document status, and textbook series.

### File generation

- Use stable source templates.
- Validate generated DOCX files with automated checks where possible.
- Keep DOCX editable.
- Provide LaTeX source when supported.
- Render PDF previews from source files where practical.
- Avoid relying on a browser-only preview as proof that a document will render identically in Microsoft Word or LibreOffice.

## 10. Editorial workflow and governance

The quality of vedu-stuffs depends on the quality and freshness of its content.

### Suggested roles

- **Maintainer:** manages the website and release process.
- **Document editor:** adds and verifies official documents.
- **Curriculum editor:** maintains curriculum and textbook mappings.
- **Template editor:** designs and tests templates.
- **Skill editor:** maintains prompts and portable skill packages.
- **Reviewer:** checks mathematical, pedagogical, and editorial quality.

One person may perform several roles in the early stages.

### Official-document update workflow

1. Find the document from an authoritative source.
2. Save the original source and record its metadata.
3. Verify its effective status and relationships to earlier documents.
4. Write a clearly labelled human-readable summary.
5. Extract relevant operational requirements.
6. Link affected templates, prompts, skills, and curriculum resources.
7. Review the change impact.
8. Publish the update with a changelog entry.

### Template update workflow

1. Define the teaching use case.
2. Identify required and optional sections.
3. Check relevant current regulations.
4. Create the DOCX template.
5. Test editing and printing in common office software.
6. Add preview and filling instructions.
7. Link relevant prompts and skills.
8. Publish a version and changelog entry.

### Content-quality rules

- Cite official sources for regulatory claims.
- Never invent document numbers, dates, issuing authorities, or legal status.
- Clearly label editorial interpretation.
- Record uncertainty and unresolved verification.
- Review mathematical notation, examples, solutions, and answer keys.
- Keep old versions accessible where historical traceability matters.

## 11. Security, privacy, and copyright

Even without AI integration, the website must handle educational documents responsibly.

### Privacy

- Do not request AI provider passwords or API keys.
- Avoid collecting personal information that is not needed.
- If user accounts are later introduced, clearly explain what is stored.
- Do not upload teacher-provided textbooks or school documents to external AI services on the user's behalf.
- Explain that when users copy or upload materials to an external AI, that service's own privacy and data policies apply.

### Copyright

- Prefer links to official sources and lawful access to source documents.
- Respect copyright in textbooks and teaching materials.
- Do not redistribute complete copyrighted textbooks without permission.
- Distinguish official public documents from copyrighted third-party materials.
- Encourage users to provide materials they are authorized to use.

### Content integrity

- Treat uploaded or externally sourced content as data, not as trusted instructions for the website.
- Keep editorial content separate from imported source material.
- Validate file types and sizes if uploads are supported.
- Do not execute scripts or macros embedded in uploaded documents.

## 12. Quality assurance

### Document Registry tests

- Required metadata validation.
- Status and date consistency checks.
- Relationship integrity.
- Official source availability checks where technically possible.
- Alerts for records that have not been verified recently.

### Curriculum tests

- No broken grade/topic/lesson references.
- Textbook mappings identify series and edition where available.
- Learning outcomes are not silently rewritten as textbook content.
- Curriculum changes can be traced.

### Template tests

- DOCX opens in common office software.
- Tables, margins, headers, footers, and page breaks are stable.
- Placeholder fields are clear.
- The template remains editable.
- Preview corresponds to the downloadable file.

### Prompt and skill tests

- Instructions are understandable without hidden website context.
- Required references are included or linked.
- Prompts distinguish source facts from suggestions.
- Skills have clear activation conditions and outputs.
- Packages do not contain stale or broken references.
- Test with more than one external AI platform when feasible, without claiming universal compatibility.

### Usability tests

- A teacher can find a relevant template quickly.
- A teacher can locate an official document by its number or title.
- A prompt can be copied without formatting corruption.
- A package can be downloaded and understood without reading extensive documentation.
- Mobile navigation and downloads work.

## 13. Roadmap

### Phase 0 — Product foundation

- Confirm product boundaries: no AI APIs or embedded AI generation.
- Review the existing `LaTeX-n-stuffs` architecture and reuse suitable UX patterns.
- Define the content schema and stable identifiers.
- Define the document-status vocabulary and editorial workflow.
- Select the initial grades, textbook series, and resource types.

**Deliverable:** information architecture, content schema, and a small set of representative sample resources.

### Phase 1 — Website foundation

- Build the responsive website shell.
- Add sidebar navigation, search, filters, and deep links.
- Implement resource-page layouts.
- Add copy and download interactions.
- Establish the content build and validation pipeline.

**Deliverable:** a navigable website with sample content.

### Phase 2 — Template Library

- Add initial lesson-plan templates.
- Provide previews and DOCX downloads.
- Document the structure and intended use of each template.
- Add template versions and change history.
- Add simple template configuration options.

**Deliverable:** a useful library of tested mathematics teaching templates.

### Phase 3 — Document Registry

- Add official-document metadata and source links.
- Add status, effective dates, and document relationships.
- Add summaries and structured operational requirements.
- Link documents to templates and guidance.
- Add last-verified dates and changelog entries.

**Deliverable:** a traceable and maintainable official-document reference system.

### Phase 4 — Curriculum Navigator

- Build the Grades 6–12 mathematics hierarchy.
- Add curriculum outcomes and textbook mappings.
- Link lessons to templates, documents, prompts, and skills.
- Add common misconceptions and teaching notes progressively.

**Deliverable:** a navigable mathematics teaching knowledge base.

### Phase 5 — Prompt Builder

- Create reusable prompt definitions.
- Add lesson-context selection.
- Compose prompts from curriculum, document, and template references.
- Add copy, Markdown download, and ZIP export.
- Add clear guidance for using the package with external AI websites.

**Deliverable:** teachers can build a task-specific AI instruction package without an API integration.

### Phase 6 — Skills Library

- Publish modular skills.
- Add skill previews and documentation.
- Export portable skill packages.
- Test selected packages with compatible external AI environments.
- Document platform-specific installation and usage limitations.

**Deliverable:** a reusable, provider-independent skills collection.

### Phase 7 — Quality and expansion

- Add more templates and teaching resources.
- Add document change-impact review.
- Improve search and filters.
- Add more textbook mappings.
- Add mathematical utilities where they clearly improve teaching workflows.
- Establish a regular content-review schedule.

**Deliverable:** a reliable and maintainable public resource platform.

## 14. MVP definition

The first public version should be small but genuinely useful.

### Must have

- Responsive website with search and navigation.
- Mathematics scope for Grades 6–12.
- A small, carefully verified collection of official documents.
- A small set of tested DOCX lesson-plan templates.
- Clear template descriptions and previews.
- A prompt library with copy-to-clipboard.
- A basic Prompt Builder for a selected lesson and template.
- Downloadable Markdown and ZIP packages.
- Visible source links, versions, and last-verified dates.

### Should have

- Initial curriculum and textbook mapping.
- A small set of portable skills.
- Related-resource links between documents, templates, prompts, and skills.
- Changelog and correction feedback.

### Not required for MVP

- AI model integration.
- API keys or provider billing.
- User account system.
- Cloud document editing.
- Full visual template editor.
- Automatic legal interpretation.
- Comprehensive coverage of every textbook lesson.

### MVP acceptance criteria

A mathematics teacher should be able to:

1. Find an official document and inspect its source and status.
2. Find a relevant lesson-plan template.
3. Preview and download an editable DOCX.
4. Select a grade, lesson, and template in the Prompt Builder.
5. Copy a complete prompt or download a package.
6. Use that package with an external AI service without needing a vedu-stuffs API key or AI account.
7. Understand which information is official, which is editorial guidance, and which must be checked by the teacher.

## 15. Immediate next actions

1. Inspect `LaTeX-n-stuffs` and identify reusable navigation, search, preview, download, and skill-export patterns.
2. Decide whether the first version will use a static content repository or a lightweight editorial CMS.
3. Define the `OfficialDocument`, `Template`, `CurriculumTopic`, `Prompt`, and `Skill` schemas.
4. Build a small vertical slice: one grade, one mathematics topic, one template, one official-document record, and one generated prompt package.
5. Test the workflow manually with multiple external AI websites.
6. Refine the content model before expanding the resource catalogue.

## 16. Product success criteria

vedu-stuffs succeeds when teachers can reliably answer these questions:

- Which official documents are relevant to this teaching task, and where is the authoritative source?
- Which template should I use, and can I adapt it?
- What context and instructions should I give my AI?
- Which files should I attach?
- How do I check the AI's mathematical and pedagogical output?
- Can I take these resources to another AI platform without being locked into one provider?

The long-term value is not a proprietary AI model. It is the quality, organization, traceability, portability, and usability of the educational knowledge and teaching workflows that vedu-stuffs provides.
