---
inclusion: manual
---

# 10 – File Upload

## Purpose

Defines how to interact with file upload controls in OrangeHRM: employee photo
upload, resume upload in Recruitment, and CSV import in PIM. Each upload
context uses a hidden `input[type="file"]` element that Playwright handles
with `setInputFiles()`.

---

## When Kiro Should Apply It

- When a test uploads an employee profile photo in PIM or My Info.
- When a test attaches a resume to a candidate record in Recruitment.
- When a test imports employees via CSV in PIM > Configuration > Data Import.
- When any other file chooser interaction is needed.

---

## Inputs

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | `Page` | Playwright Page object |
| `filePath` | `string` | Absolute path to the file, resolved with `path.join` |
| `mimeType` | `string` | Optional MIME type override for `setInputFiles` |

---

## Patterns Reference

### 1. Employee Photo Upload (PIM / My Info)

The photo upload widget in PIM shows a circular avatar with a pencil icon. The
hidden file input is a sibling of the avatar container.

```typescript
import path from 'path';

// Set the file on the hidden input directly — no need to click the avatar
const photoInput = page.locator('input[type="file"]');
await photoInput.setInputFiles(path.join(__dirname, '../../testdata/sample_photo.jpg'));

// Wait for the preview to update
await page.locator('.employee-image-preview').waitFor({ state: 'visible', timeout: 10000 });

// Save the photo
await page.getByRole('button', { name: 'Save' }).click();
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 15000 });

// Assert toast
const toast = page.locator('.oxd-toast');
await toast.waitFor({ state: 'visible', timeout: 10000 });
```

### 2. Resume Upload (Recruitment > Add Candidate)

```typescript
const resumeInput = page.locator('input[type="file"]');
await resumeInput.setInputFiles(
  path.join(__dirname, '../../testdata/sample_resume.pdf')
);

// The file name should appear next to the upload control
await expect(page.locator('.oxd-file-name')).toContainText('sample_resume.pdf');
```

### 3. CSV Import (PIM > Configuration > Data Import)

```typescript
// Navigate to PIM > Configuration > Data Import
// Upload the CSV template
const csvInput = page.locator('input[type="file"]');
await csvInput.setInputFiles(
  path.join(__dirname, '../../testdata/employee_import_template.csv')
);

await page.getByRole('button', { name: 'Upload' }).click();
await page.locator('.oxd-loading-spinner').waitFor({ state: 'hidden', timeout: 30000 });

// Assert success message or record count
const toast = page.locator('.oxd-toast');
await toast.waitFor({ state: 'visible', timeout: 15000 });
```

### 4. Using the File Chooser Event (alternative)

Use this pattern only when `setInputFiles()` does not trigger the upload — for
example, when the input is replaced by a custom button that opens a native OS
file picker.

```typescript
const [fileChooser] = await Promise.all([
  page.waitForEvent('filechooser'),
  page.getByRole('button', { name: 'Browse' }).click(),
]);
await fileChooser.setFiles(path.join(__dirname, '../../testdata/sample_photo.jpg'));
```

---

## Test Data Files

Place all test fixture files in `testdata/`:

```
testdata/
├── sample_photo.jpg          ← JPEG < 1 MB for employee photo tests
├── sample_resume.pdf         ← PDF for Recruitment resume tests
└── employee_import_template.csv  ← CSV matching OrangeHRM import format
```

Use `path.join(__dirname, '../../testdata/<filename>')` to build the absolute
path from any file inside `tests/ui/`.

---

## Rules and Constraints

- **Do** use `setInputFiles()` directly on `input[type="file"]` as the first
  approach.
- **Do** use `path.join(__dirname, ...)` to build file paths — never hardcode
  absolute paths.
- **Do** keep test fixture files small (photos < 1 MB, PDFs < 500 KB) to avoid
  slow uploads on the shared demo.
- **Do** wait for the upload confirmation (file name label, toast, or preview)
  before clicking Save.
- **Do not** use `page.click()` on the file input — Playwright requires
  `setInputFiles()` or the file chooser event pattern.
- **Do not** upload real personal data, sensitive documents, or large files to
  the shared public demo.

---

## OrangeHRM-Specific Observations (verified live)

- The employee photo input (`input[type="file"]`) is hidden with `display:none`
  or `opacity:0`. Playwright's `setInputFiles()` works on hidden file inputs
  without needing to make them visible first.
- Accepted photo formats on the live demo: JPEG, PNG, GIF. Maximum file size is
  approximately 1 MB. Files exceeding this show a validation message below the
  upload widget.
- The Recruitment resume upload shows the uploaded file name in `.oxd-file-name`
  next to the upload button after a successful selection.
- The PIM CSV import processes the file server-side. After clicking Upload, wait
  up to 30 seconds for the spinner to clear before asserting on the result.
  The import result message appears as a toast or as inline text below the
  upload form depending on the OrangeHRM version.
