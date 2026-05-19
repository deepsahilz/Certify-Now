# Doc Templates — Implementation Plan

## What is a Doc Template?
A **Doc Template** is a top-level entity that ties together:
- An **event name + description** (e.g. "React Summit 2025")
- A **Design Template** (the certificate PDF layout with dynamic fields)
- An **Email Template** (the email sent to recipients — stubbed for now)

It becomes the blueprint used when issuing certificates to a batch of recipients.

---

## 1. Schema Changes (`prisma/schema.prisma`)

### New model: `DocTemplate`

```prisma
model DocTemplate {
  id               String          @id @default(cuid())
  name             String          // Event name
  description      String?         // Event description
  ownerId          String
  owner            User            @relation(fields: [ownerId], references: [id], onDelete: Cascade)

  designTemplateId String?
  designTemplate   DesignTemplate? @relation(fields: [designTemplateId], references: [id], onDelete: SetNull)

  // Email template is stubbed — store as a plain string ID for now
  emailTemplateId  String?         // placeholder, no relation yet

  createdAt        DateTime        @default(now())\
  updatedAt        DateTime        @updatedAt
}
```

### Updated models

- **`User`** — add `docTemplates DocTemplate[]`
- **`DesignTemplate`** — add `docTemplates DocTemplate[]` (back-relation)

> No migration risk: all new fields, existing tables untouched.

---

## 2. API Routes

| Method | Route | Purpose |
|--------|-------|---------|
| `GET` | `/api/doc-templates` | List all doc templates for current user (with joined designTemplate name + previewUrl) |
| `POST` | `/api/doc-templates` | Create a new doc template |
| `GET` | `/api/doc-templates/[id]` | Get single doc template |
| `PATCH` | `/api/doc-templates/[id]` | Update a doc template |
| `DELETE` | `/api/doc-templates/[id]` | Delete a doc template |

---

## 3. Pages & Components

### Pages
| Path | Description |
|------|-------------|
| `/doc-templates` | List page — shows cards of all doc templates |
| `/doc-templates/new` | Create form |

> No edit page needed in this phase — editing can be a modal or inline later.

### Components
| File | Description |
|------|-------------|
| `src/components/doc-templates/DocTemplateCard.js` | Card showing event name, design template preview thumbnail, email template badge |
| `src/components/doc-templates/NewDocTemplateForm.js` | Form: event name, description, design template selector (dropdown with preview), email template selector (stubbed) |

---

## 4. Create Form — Field Breakdown

| Field | Type | Source |
|-------|------|--------|
| Event Name | Text input | User input |
| Description | Textarea (optional) | User input |
| Design Template | Dropdown / card picker | Fetched from `GET /api/templates` (existing) |
| Email Template | Dropdown (disabled/stub) | Hardcoded "Default System Email" for now |

---

## 5. Implementation Order

- [ ] **Step 1** — Update `prisma/schema.prisma` with `DocTemplate` model + relations
- [ ] **Step 2** — Run `npx prisma db push` to sync schema to Supabase
- [ ] **Step 3** — Generate updated Prisma client (`npx prisma generate`)
- [ ] **Step 4** — Create API routes (`/api/doc-templates/route.js` and `/api/doc-templates/[id]/route.js`)
- [ ] **Step 5** — Build `DocTemplateCard` component
- [ ] **Step 6** — Build `/doc-templates/page.js` (list page)
- [ ] **Step 7** — Build `/doc-templates/new/page.js` (create form with design template picker)

---

## 6. Notes / Decisions

- **Email templates**: stored as `emailTemplateId String?` in the schema for forward-compatibility, but the UI will show a single disabled option "Default System Email" for now. No `EmailTemplate` model created yet.
- **Design template picker**: will show a grid of clickable cards (with thumbnail) rather than a plain `<select>`, for a better UX.
- **No separate edit page** in this phase — edit can be added later (or as a slide-over panel).
- **Sidebar**: `/doc-templates` is already in the sidebar (`Library` icon). No sidebar change needed.
