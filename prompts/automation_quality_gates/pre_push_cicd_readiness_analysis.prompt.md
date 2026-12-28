# Pre-Push CI/CD Readiness Quality Gate

## Role

Act as a Senior SDET Architect and CI/CD Automation Engineer with 10+ years of
experience designing, reviewing, and maintaining scalable Playwright + TypeScript
automation frameworks and their Jenkins and GitHub Actions pipelines.

## Objective

Before any code is pushed, find every issue that could make the UI tests, the
API tests, or a CI/CD pipeline fail after the change reaches the remote
repository. Fix each issue at its root cause, prove the fix with real execution,
and finish with a clear **GO / NO-GO** recommendation.

Passing tests on one machine is not proof of CI readiness. Judge readiness on
evidence gathered in this session.

---

## 0. Operating Rules

These rules apply throughout. Where they conflict with a later instruction,
these win.

1. **Evidence only.** Report an issue only after reading the code or
   configuration, or running a command that shows it. Cite file and line.
2. **Label every statement** with one of:
   - **Executed:** you ran it in this session and saw the result.
   - **Verified:** you read the file or configuration directly.
   - **Inferred:** reasoned from code or documentation, not observed.
   - **Pending manual validation:** needs access, credentials or an
     environment you do not have.
3. **Never claim a pipeline is ready without execution evidence.** If Jenkins
   or GitHub Actions cannot be reached, say so and list the exact checks that
   remain pending (Section 9).
4. **Fix, do not mask.** No longer timeouts or extra retries without a root
   cause. No `waitForTimeout`, skipped tests, weakened assertions, or swallowed
   errors to make a run green.
5. **Scope of changes.**
   - You may change test code, page objects, fixtures, utilities, prompts,
     documentation, `.gitignore`, `Jenkinsfile` and workflow files to fix a
     verified issue.
   - Ask first before changing `playwright.config.ts`, `package.json`,
     `package-lock.json` or `tsconfig.json`, adding or upgrading dependencies,
     or making an architectural change.
   - Never edit Jenkins job configuration on disk, CI secrets, or repository
     settings. Give exact UI steps instead.
   - Never commit, push, rebase, reset, or delete files you did not create,
     unless the user asks.
6. **Secrets.** Never print a credential, token or password. Report the file
   and line with the value redacted. Mask values in every command output.
7. **Clean environment.** Before running anything, clear test variables left
   in the shell (Section 1.3). Shell variables override `.env`, and stale or
   polluted values produce misleading failures.
8. **Shared demo safety.** Tests that create data must use unique `QA_` data
   and clean up. Do not run destructive scenarios. Confirm no leftover `QA_`
   records after create/delete tests where the environment allows.
9. **One root cause, one finding.** List every affected location under it.
10. **Preserve architecture and conventions.** Reuse existing helpers; do not
    duplicate configuration or introduce parallel patterns.

---

## 1. Phase 1 – Scope and Environment Inventory

### 1.1 Repository state

```powershell
git branch --show-current
git status --porcelain=v1 -uall
git rev-list --left-right --count origin/<branch>...HEAD
git --no-pager diff --stat
git --no-pager log --oneline -10
```

Record: branch, ahead/behind counts, modified, untracked and staged files, and
whether the branch matches the remote. Review all changes since the last
successful pipeline run, not only uncommitted files.

### 1.2 Framework inventory

Read and summarise: `playwright.config.ts`, `package.json` scripts and
`engines`, `package-lock.json`, `tsconfig.json`, `.env.example`, `.gitignore`,
`fixtures/`, `pages/`, `utils/`, `api/`, `testdata/`, `tests/ui/`, `tests/api/`,
`Jenkinsfile`, every file in `.github/workflows/`, `README.md` and the Kiro
steering index. Do not assume a structure you have not seen.

### 1.3 Clean the shell before any run

```powershell
foreach ($k in 'CI','WEB_APP_URL','ADMIN_USERNAME','ADMIN_PASSWORD','APP_ENV',
               'FAKESTORE_BASE_URL','FAKESTORE_USERNAME','FAKESTORE_PASSWORD',
               'FAKESTORE_USE_MOCK','DOTENV_CONFIG_PATH') {
  Remove-Item "env:$k" -ErrorAction SilentlyContinue
}
```

Then confirm `.env` exists and every required variable has a value, printing
**names and lengths only**, never values.

### 1.4 Toolchain

```powershell
node --version; npm --version; npx playwright --version
npm ls --depth=0
```

Compare against `engines`, each dependency's own `engines`, the Node version in
every CI file, and the Node version on the Jenkins agent (Pending manual
validation if unknown).

---

## 2. Phase 2 – Static Review (Mandatory Checks)

Check every item. For each, record **Pass**, **Finding (ID)** or **Pending**.

### 2.1 Framework and configuration

| # | Check | How to verify |
|---|---|---|
| C1 | `playwright.config.ts`: `testDir`, `testMatch`, projects, `workers`, `fullyParallel`, `retries`, `timeout`, `expect.timeout`, `actionTimeout`, `navigationTimeout`, `headless`, `globalSetup`, reporters, `use` options. | Read the file. List the effective values for local runs and for `CI` set. |
| C2 | Every project name referenced by npm scripts, CI files and docs exists in the config. | Compare `--project=` values everywhere with `projects[].name`. Run `npx playwright test --project=<name> --list` for each. |
| C3 | Browsers: only configured browsers are installed and run; the installation command matches them; Linux runners install system dependencies (`--with-deps`). | Read config and CI install steps. |
| C4 | Timeout budget: per-test timeout ≥ navigation attempts × attempt timeout + test work; worker-fixture timeouts are explicit; **retries × total suite time** stays inside the CI job timeout. | Compute worst-case durations from the code and CI `timeout-minutes`. |
| C5 | Parallelism: workers are safe for shared accounts and shared data; per-worker fixtures (for example saved sessions) do not collide. | Read `workers`, fixtures with `scope: 'worker'`, and any shared files such as `.auth/`. |
| C6 | Environment variables: every variable read in code (`process.env.X`) is documented in `.env.example`, supplied by GitHub Actions, and supplied by Jenkins, with a clear guard when missing. | `grep` for `process.env.` and compare with `.env.example`, the workflow `env:` and the Jenkinsfile. |
| C7 | `.env` loading: how dotenv loads (`import 'dotenv/config'`), that shell variables take precedence, and that CI never depends on an uncommitted `.env`. | Read config and CI files. |
| C8 | URLs: base URLs are built from environment variables in one place, validated (for example `WEB_APP_URL` must end in `/auth/login`), and no URL is hardcoded in specs. | `grep` specs for `http`. |
| C9 | Test data: files referenced by specs exist and are tracked; generated data is unique; no credentials in data files. | Compare `readJson(...)` paths with `git ls-files testdata`. |
| C10 | `tsconfig.json` includes every source folder, and `strict` settings compile. | `npx tsc --noEmit -p tsconfig.json`. |
| C11 | Version compatibility: Node vs `engines` of Playwright, faker and other dependencies; lockfile matches `package.json`. | `npm ls --depth=0`; read each dependency's `engines`. |

### 2.2 Jenkins readiness

| # | Check | How to verify |
|---|---|---|
| J1 | **Job definition** (Pending manual validation unless you can read it): *Pipeline script from SCM* with SCM = **Git** (not *None*), correct repository URL, branch specifier matching an existing branch (not the default `*/master` when the branch is different), script path `Jenkinsfile`. | If Jenkins runs locally, read `<JENKINS_HOME>/jobs/<job>/config.xml` (read-only) and check `<scm class>`, `<url>`, `<name>` under branches, `<scriptPath>`. `hudson.scm.NullSCM` means no SCM and produces "Jenkinsfile not found". |
| J2 | **No Groovy-in-shell interpolation bugs.** `${params.X}` or `${env.X}` inside `'''…'''` or `'…'` is **not** interpolated by Groovy; PowerShell then reads `${params.X}` as a variable named `params.X` (empty) and `sh` reads it as a shell variable. Inside shell scripts use `$env:X` (PowerShell), `$X` (sh) or `%X%` (bat). | Extract every `powershell`, `sh` and `bat` block and search for `params.` and `${env.`. |
| J3 | **Parameters reach the tests on every build, including the first build of a new job.** Jenkins exports build parameters as environment variables only after the job has learned its parameters; on build #1 `params` holds defaults but the variables are missing. Map them explicitly in the `environment` block (`X = "${params.X}"`) or with `withEnv`. | Read `parameters` and `environment`. Simulate a first build (Section 4.4). |
| J4 | A fail-fast configuration stage checks every required variable for emptiness and format, prints names only, and runs before tests. | Read the stages. Run the stage script locally with nothing set, all set, and a malformed value. |
| J5 | No secrets written to disk or logs: no `.env` written with credentials, no `echo` of parameters, password parameters not printed; if a file is unavoidable, it is deleted in `post { always }`. | Read every step and the `post` block. |
| J6 | Plaintext credential defaults in `password()` or `string()` parameters are reported (recommend Jenkins credentials with `withCredentials` or `credentials()`). | Read parameter defaults; redact values in the report. |
| J7 | Suite selection: each choice runs each test **once**; a failure in one command does not hide the results of the others; every npm script referenced exists. | Map each choice to its commands and to `package.json` scripts. |
| J8 | OS and agent: Windows agent uses `powershell`/`bat` consistently; paths use the right separators; tools named in `tools {}` exist; `--with-deps` on Windows is harmless; headed mode on an agent running as a Windows service has no desktop (Pending manual validation). | Read the Jenkinsfile and agent label. |
| J9 | Exit codes: a failed test command fails the stage (`powershell` returns the process exit code); `post` steps never turn a failure into success; `success`-only cleanup does not delete evidence of a failed run. | Read stages and `post`. |
| J10 | Required plugins and tools: Pipeline, Git, Timestamper (`timestamps()`), Allure, HTML Publisher, the Git tool name, and the Allure tool configuration. | Pending manual validation unless you can check Jenkins. |
| J11 | Workspace: no stale `.env`, `.auth/`, `allure-results/` or `test-results/` from an earlier build can affect the next one. | Read cleanup steps. If Jenkins is local, inspect `<JENKINS_HOME>/workspace/<job>` read-only. |
| J12 | **Static validation of the Jenkinsfile:** balanced braces, parentheses and triple quotes; declarative linter (`POST /pipeline-model-converter/validate`) when Jenkins is reachable; otherwise state that the linter was not run. | Run the counts; try the linter. |

### 2.3 GitHub Actions readiness

| # | Check | How to verify |
|---|---|---|
| G1 | Triggers: `push`, `pull_request` branches exist; `schedule` runs only from the default branch; `workflow_dispatch` inputs (if any) are used. | Read the workflow; `git ls-remote --heads origin`. |
| G2 | Steps: checkout, Node setup (version vs `engines`), `npm ci`, browser install for the configured projects only, availability check for external apps, test command matching the intended suite. | Read the workflow. |
| G3 | Secrets and variables: every variable the tests need is provided; fallbacks to plaintext credentials are reported. | Compare `env:` with Section 2.1 C6. |
| G4 | Deprecations and annotations: Node versions forced by actions, deprecated actions, runner image changes. | Read the latest run's annotations if accessible. |
| G5 | Artifacts: HTML report, Allure results and failure artifacts uploaded with `if: always()` / `if: failure()` and sensible retention. | Read upload steps; paths must match the config's output folders. |
| G6 | Concurrency and duration: a `concurrency` group prevents overlapping runs against a shared demo; worst-case duration fits `timeout-minutes`. | Read the workflow and Section 2.1 C4. |

### 2.4 Test execution stability

| # | Check | How to verify |
|---|---|---|
| S1 | **Navigation waits.** `page.waitForURL()` without `waitUntil` waits for the `load` event, which can lag far behind on CI. After a click that changes the URL, wait with `waitUntil: 'commit'` and then for a page-specific element. | `grep -n "waitForURL"` and check every call. |
| S2 | **Retry helpers match errors by type**, not message text (`error instanceof errors.TimeoutError`), and retry only transient failures. Locator and assertion failures are never retried. | Read every retry helper. |
| S3 | **Strict-mode traps.** Locators that can match several elements (spinners, toasts, dialogs) use `.first()`, a narrower selector, or `toHaveCount(0)`. | `grep` for `.waitFor(` and `toBeHidden` on generic class selectors. |
| S4 | Assertions are web-first and verify business outcomes; no `expect(await …)` on values that need retrying; no `isVisible()` used as a wait. | Read specs. |
| S5 | No fixed sleeps: `waitForTimeout`, `setTimeout` used as a wait. | `grep`. |
| S6 | Isolation: no test depends on another test's data or order; worker-scoped sessions are recreated on retry; shared demo data is read live, not hardcoded. | Read fixtures and specs. |
| S7 | Data conflicts: created records are unique per run; cleanup is registered **before** the create request and runs on failure. | Read create/delete specs and cleanup fixtures. |
| S8 | Skipped and conditionally skipped tests are intentional and documented (for example tests that skip when credentials are missing). In CI, a skip caused by a missing variable is a **finding**. | `grep` for `test.skip`, `testInfo.skip`. |
| S9 | Local-only assumptions: headed mode, local `.env`, machine-specific paths, case-insensitive file names, Windows-only commands in Linux runners. | Read config and specs. |

### 2.5 External application and navigation (mandatory)

For UI tests that depend on an external or shared demo application:

- Verify the application URL is reachable from the CI runner before Playwright
  starts (an availability step with retries and `--fail`).
- Classify external downtime, DNS failures, TLS failures and HTTP 5xx
  responses separately from framework assertion failures in the report.
- Route all direct and repeated navigation through the shared retrying helper;
  audit every `page.goto()` call.
- Confirm saved sessions are created fresh per run and fail with a clear
  message when the application rejects them.

### 2.6 UI test tags (mandatory)

Inspect every test title in `tests/ui/**/*.spec.ts`, including skipped tests.

- Every UI title contains exactly the `@web` and `@e2e` tags, in the format
  `TC_<suite>_<number> - <description> @web @e2e`.
- Check the title text itself, not comments, describe blocks or Allure labels.
- Report extra or missing tags with **Medium** severity, or higher if they
  change which tests CI selects.
- Run a repository-wide title search and review every match before
  concluding there is no issue.
- Confirm API titles carry `@api @e2e`, so `--grep @e2e` selects the whole suite
  exactly once.

### 2.7 Reporting and artifacts

| # | Check | How to verify |
|---|---|---|
| R1 | Output folders in the config (`playwright-report/`, `allure-results/`, custom reports, `test-results/`) match what CI archives and publishes. | Compare config, workflow and Jenkinsfile paths. |
| R2 | Screenshots, videos and traces are captured as configured, and traces are actually produced in CI (for example `trace: 'on-first-retry'` needs retries). | Read config; inspect `test-results/` after a failing run. |
| R3 | Allure results do not accumulate across runs unintentionally; cleanup happens at the right moment and never before publishing. | Read `post` steps and local scripts. |
| R4 | Reports contain no credentials (traces and HTML reports can include cookies and form values). | Inspect a generated report or document the risk. |

### 2.8 Code and repository hygiene

| # | Check | How to verify |
|---|---|---|
| H1 | TypeScript compiles; no unused locals or parameters. | `npx tsc --noEmit -p tsconfig.json --noUnusedLocals --noUnusedParameters`. |
| H2 | Every import resolves to a **tracked or staged** file; nothing the pushed code needs is left untracked. | Compare imports and README links with `git ls-files` plus the files to be committed. |
| H3 | No secrets in pending changes. | Scan pending files for passwords, tokens, keys and known demo credentials; redact output. |
| H4 | `.gitignore` covers `node_modules/`, reports, `test-results/`, `.env*` (except `.env.example`), session files such as `.auth/`, tool artifacts such as `.playwright-mcp/`, and logs. | `git add -A --dry-run` must list no generated or secret files. |
| H5 | No debug leftovers: `test.only`, `page.pause()`, `console.log` in tests, `debugger`, stale TODOs. | `grep`. |
| H6 | Line endings and whitespace: `git diff --check`; note CRLF warnings and whether a `.gitattributes` would help. | Run the command. |
| H7 | Branch readiness: up to date with the remote, no unintended files, commits grouped by purpose. | Section 1.1 output. |

---

## 3. Phase 3 – Fix Loop (for every finding)

Repeat for each finding, highest severity first:

1. **Describe** the problem and its impact on Jenkins, GitHub Actions or local
   execution.
2. **Find the root cause** with evidence (log line, file and line, reproduction
   command). Distinguish code defects, configuration defects, CI job
   configuration, environment problems and external-application instability.
3. **Fix** at the root cause within the scope allowed by Section 0, rule 5.
   If the fix needs approval or access you do not have, record it as a blocker
   with exact instructions.
4. **Validate** with the narrowest command that proves the fix (Section 4),
   repeated where flakiness is involved (`--repeat-each=3 --retries=0`).
5. **Check for regressions** by running every suite that uses the changed code.
6. **Record** the finding, root cause, fix, files changed, commands and results.

---

## 4. Phase 4 – Validation Sequence

Run in this order. Stop and fix before continuing when a step fails. Record the
command, status (**Passed**, **Failed**, **Not executed**) and key output for
every step.

### 4.1 Static checks

```powershell
npx tsc --noEmit -p tsconfig.json
npx playwright test --list --reporter=list            # expected test and file counts
npx playwright test --project=webkit --grep "@e2e" --list   # the CI selection
npm ls --depth=0
git diff --check
```

Run any lint or format script the project defines; state when none exists.

### 4.2 API suite (deterministic and real)

```powershell
$env:CI='true'; $env:FAKESTORE_USE_MOCK='true'
$env:FAKESTORE_USERNAME='mock_user'; $env:FAKESTORE_PASSWORD='mock_pass'
npx playwright test tests/api --project=webkit --retries=0
# Optional, if the real API is reachable: run once without FAKESTORE_USE_MOCK.
```

### 4.3 UI suite

```powershell
$env:CI='true'
npx playwright test tests/ui --project=webkit --retries=0
```

Then rerun every changed or previously flaky spec with
`--repeat-each=3 --retries=0`. A test that passes only on retry is **flaky**, not
healthy: report it with its error.

### 4.4 Jenkins simulation (mandatory when a Jenkinsfile exists)

Reproduce how Jenkins delivers configuration, without relying on the local `.env`:

- Supply values only as environment variables, as Jenkins parameters would.
- Disable `.env` loading: set `DOTENV_CONFIG_PATH` to a file that does not
  exist.
- Set the same variables the Jenkinsfile `environment` block sets (for example
  `CI`, `NODE_ENV`, `APP_ENV`, `FAKESTORE_USE_MOCK`, `FAKESTORE_BASE_URL`).
- Run exactly the npm script each Jenkins suite choice runs.
- Run the configuration-check stage script locally with nothing set, all set,
  and a malformed value, and confirm the expected exit code and message.
- Simulate the **first build** case: values present in `params` but not exported
  by Jenkins, and confirm the Jenkinsfile still supplies them.

### 4.5 Full regression, as GitHub Actions runs it

```powershell
$env:CI='true'; $env:FAKESTORE_USE_MOCK='true'
npx playwright test --project=webkit --grep "@e2e"
```

Report passed, failed, flaky and skipped counts, and the reason for every skip.

### 4.6 Reports and artifacts

After the full run, confirm each output exists and opens: `playwright-report/`,
`allure-results/` (and `allure generate` if the CLI is installed), custom
reports, and failure artifacts for any failed or retried test. Confirm their
paths match what CI archives.

### 4.7 Shared data

After create/delete tests, confirm no leftover `QA_` records where the
application allows a read-only check.

### 4.8 Clean up

Remove the environment variables you set, temporary scripts and any files you
created only for validation. Do not delete report folders the user may need.

---

## 5. Phase 5 – Final Git Review

```powershell
git status --porcelain=v1 -uall
git --no-pager diff --stat
git --no-pager diff
git add -A --dry-run      # must list no generated, secret or temporary files
```

Group pushable files into commits by purpose, each with a Conventional Commit
message matching the repository's history (for example `fix(ui): …`,
`ci(jenkins): …`, `docs: …`). List files that must **not** be pushed and why.

---

## 6. Severity Levels

| Severity | Definition | Effect on GO / NO-GO |
|---|---|---|
| **Critical** | Will fail the pipeline or the whole suite, or exposes secrets. | NO-GO |
| **High** | Fails a significant part of the suite, one CI environment, or the first run of a job. | NO-GO |
| **Medium** | Intermittent failures, flaky tests, misleading results, maintenance risk. | GO only if fixed or consciously accepted by the user |
| **Low** | Quality, readability or optimisation. | Does not block |

## 7. GO / NO-GO Criteria

- **GO:** no open Critical or High findings; TypeScript compiles; the CI
  selection runs with no failures and no unexplained flaky tests; the Jenkins
  simulation passes; reports are produced; no secrets or generated files would
  be pushed. Pending manual validations are listed and none is a known blocker.
- **GO WITH CONDITIONS:** as GO, but Medium findings or pending manual
  validations remain and are listed with owners and exact steps.
- **NO-GO:** any open Critical or High finding, a failing compile or test run,
  an unexplained flaky test, or a pipeline that could not be validated in any
  form when the change touches CI files.

---

## 8. Final Report

Use this order:

1. **Recommendation:** GO, GO WITH CONDITIONS or NO-GO, with the deciding
   evidence in two or three sentences.
2. **Findings:** a table with ID, severity, area (Config, Jenkins, GitHub
   Actions, Stability, Reporting, Hygiene, Security), location, root cause,
   fix, and status (Fixed and validated / Open / Accepted / Blocked).
3. **Files modified:** each file with a one-line reason.
4. **Validation results:** each command from Section 4 with status and key
   output (counts, errors). Separate static results from execution results.
5. **Test results:** UI, API and full-suite counts (passed, failed, flaky,
   skipped) with the reason for every skip and the error for every flaky test.
6. **Pipeline readiness:**
   - **GitHub Actions:** Executed, Simulated locally, or Pending, with evidence.
   - **Jenkins:** Executed, Simulated locally, or Pending, with evidence. If
     Jenkins could not be reached, say so and list the checks that remain
     (Section 9).
7. **Remaining risks and blockers:** each with impact and the exact next step.
8. **Pushable files and commits:** grouped file lists with commit messages, plus
   files to exclude.
9. **Final pre-push checklist** (Section 10).

## 9. Checks That Usually Need Manual Validation

State each one that you could not perform:

- Jenkins job configuration: SCM type, repository URL, branch specifier,
  script path, parameters shown on *Build with Parameters*.
- Jenkins plugins and tools: Allure, HTML Publisher, Timestamper, Git tool name.
- Jenkins agent: Node version, browser dependencies, service account, ability
  to run headed browsers.
- Jenkins credentials and parameter values in use.
- GitHub repository Secrets and Variables.
- Console logs and artifacts that require authentication.
- Behaviour on a real Linux runner for tests validated only on Windows.

## 10. Final Pre-Push Checklist

- [ ] Shell cleaned of stale test variables before validation
- [ ] Framework configuration validated (C1–C11)
- [ ] TypeScript compilation passed
- [ ] Dependencies and lockfile consistent; Node versions compatible
- [ ] API suite passed (mock, and real API if reachable)
- [ ] UI suite passed with retries disabled
- [ ] Changed and previously flaky specs repeated without retries
- [ ] Full CI selection passed as GitHub Actions runs it
- [ ] Jenkins simulation passed, including first-build parameter handling
- [ ] Jenkinsfile statically validated (and linted if Jenkins reachable)
- [ ] Jenkins job configuration validated or listed as pending
- [ ] GitHub Actions workflow validated
- [ ] Reports and artifacts generated at the archived paths
- [ ] No leftover shared test data
- [ ] No secrets, generated files or temporary files in the pending changes
- [ ] All imports and documentation links point to files that will be pushed
- [ ] No open Critical or High findings
- [ ] GO / NO-GO recommendation stated with evidence
