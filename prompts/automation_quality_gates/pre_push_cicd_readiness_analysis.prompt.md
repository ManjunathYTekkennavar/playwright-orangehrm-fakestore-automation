# Pre-Push CI/CD Readiness Analysis

## Role

Act as a Senior SDET Architect and CI/CD Automation Engineer with 10+ years of
experience designing, reviewing, and maintaining scalable Playwright automation
frameworks.

## Objective

Perform a complete Pre-Push CI/CD Readiness Analysis of the entire automation
framework before any code changes are pushed to the Git repository.

The goal is to find issues that could cause automation scripts, test execution,
or CI/CD pipelines to fail after the changes reach the remote repository, and to
confirm that the framework is stable, maintainable, and compatible with the
configured CI/CD environments.

---

## 1. Complete Framework Analysis

- Analyze every relevant file and folder in the automation framework.
- Understand the existing architecture, dependencies, configurations, and
  execution flow.
- Do not restrict the analysis to test scripts.
- Identify missing configurations, incorrect implementations, inconsistencies,
  and potential execution failures.
- Preserve the existing framework architecture and coding conventions.

## 2. Playwright Configuration Analysis

Review the following files and configurations wherever applicable:

- `playwright.config.ts`
- `package.json` and lock files
- TypeScript configuration (`tsconfig.json`)
- Environment and test-data configuration
- Browser configuration (Chromium, Firefox, WebKit)
- Browser installation and dependency requirements
- Parallel execution and worker settings
- Retry, timeout, and test execution settings
- Authentication and storage state configuration
- Fixtures, hooks, and test dependencies
- Test tagging and execution filters
- Reporting configuration (Allure and HTML)
- Screenshot, video, and trace configuration

Identify any configuration that may work locally but fail in CI.

## 3. CI/CD Pipeline Analysis

Review all CI/CD-related files in detail, particularly:

- `.github/workflows/playwright.yml`
- Other workflow files under `.github/workflows/`
- `Jenkinsfile`, if present
- CI/CD environment variables and secrets
- Node.js and npm versions
- Dependency installation commands
- Playwright browser installation commands
- Operating system compatibility
- Test execution commands
- Browser-specific execution configuration
- Artifact generation and publishing
- Test report generation and retention
- Pipeline conditions and job dependencies
- Exit codes and failure handling

Verify that the pipeline configuration supports the framework's intended
execution strategy.

## 4. Test Script and Framework Dependency Analysis

Review all UI and API automation scripts. Check for:

- Syntax and TypeScript compilation errors
- Invalid imports and missing dependencies
- Incorrect fixture implementations
- Invalid locators and unsupported Playwright APIs
- Incorrect API request configuration
- Hardcoded URLs, credentials, and environment-specific values
- Test dependencies and execution-order assumptions
- Flaky scenarios and unnecessary fixed waits
- Browser compatibility issues
- Missing error handling and improper assertions
- Incorrect test-data management
- Parallel execution issues
- Inconsistent test naming and tagging
- Misleading or extra test tags
- External application availability and navigation retry behavior

Identify issues that could cause local or CI execution failures.

### Mandatory External Application and Navigation Validation

For UI tests that depend on an external demo application:

- Verify the configured application URL is reachable from the CI runner
  before Playwright starts the UI suite.
- Classify external downtime, DNS failures, TLS failures, and HTTP 5xx
  responses separately from framework assertion failures.
- Ensure shared navigation helpers retry only transient navigation failures,
  including cancelled operations, detached frames, navigation timeouts, and
  network errors.
- Do not retry deterministic locator or assertion failures.
- Include direct `page.goto()` calls in the audit and route shared or repeated
  navigation through a retrying page-object/helper method.

### Mandatory UI Test Tag Validation

Inspect every test title in `tests/ui/**/*.spec.ts`, including skipped tests.

- Every UI test title must contain exactly the `@web` and `@e2e` tags.
- Do not preserve or report any additional UI tag such as `@critical`,
  `@negative`, `@functional`, `@session`, or `@destructive`.
- Verify tags in the test title text itself, not only in comments, describe
  blocks, Allure metadata, or test configuration.
- Reuse the exact UI title format:
  `TC_<suite>_<number> - <description> @web @e2e`
- Report each affected file and line with **Medium** severity unless an extra
  tag prevents a required CI selection or introduces incorrect test routing.
- Run a repository-wide UI tag search and review every match before concluding
  that no tag issue exists.

## 5. Local vs CI Execution Compatibility

Evaluate whether the framework will behave consistently across local and CI
environments. Consider:

- Headless vs headed execution
- Browser and operating system differences
- Execution speed and resource limits
- Network and API availability
- Environment variable availability
- File and directory paths
- Case-sensitive file references
- Permissions and file-system dependencies
- Browser-specific compatibility
- Retry and timeout configuration

Highlight scenarios where tests may pass locally but fail in CI.

## 6. Git Repository and Pre-Push Validation

Review the framework for Git-related issues:

- Missing required configuration files
- Incorrect `.gitignore` entries
- Accidentally committed sensitive information
- Missing dependencies or lock files
- Unnecessary generated files and reports
- Incorrect relative paths
- Missing scripts required for CI execution
- Inconsistent branch-specific configuration

Identify which files must be committed, which should be excluded, and any
repository configuration that needs correction.

## 7. Issue Classification

Classify every issue by severity:

| Severity | Definition |
|----------|------------|
| **Critical** | Will likely cause the pipeline or the entire test suite to fail. |
| **High** | May cause significant test execution or browser-specific failures. |
| **Medium** | Could cause intermittent failures, maintenance issues, or inconsistent execution. |
| **Low** | Improvements to code quality, maintainability, or optimization. |

For every issue, provide:

1. Issue description
2. Root cause
3. Why it could fail in CI/CD
4. Affected file and exact location, where possible
5. Recommended solution
6. Expected outcome after the fix

## 8. Recommended Changes

Provide actionable recommendations for every issue, clearly separated into:

- Mandatory changes before pushing code
- Recommended improvements
- Optional framework optimizations

Rules:

- Do not modify any files during the analysis.
- Do not report an issue without verifying the relevant implementation or
  configuration.
- If an issue cannot be verified, mark it as **requiring manual validation**.

---

## 9. Final Analysis Report

After completing the analysis, produce a structured summary in the following
format.

### A. Overall CI/CD Readiness

Give one overall assessment and explain it with supporting findings:

- Ready to Push
- Ready with Minor Changes
- Not Ready to Push

### B. Execution Risk Summary

| Severity | Issue Count | Description |
|----------|------------:|-------------|
| Critical |  |  |
| High     |  |  |
| Medium   |  |  |
| Low      |  |  |

### C. Detailed File-Wise Findings

Include every affected file, not only the main configuration files.

| File Path | Identified Issue | Severity | Recommended Modification |
|-----------|------------------|----------|--------------------------|
|  |  |  |  |

### D. Mandatory Changes Before Pushing

List every change required to minimize the risk of CI/CD failure. For each
change, specify:

- File path
- What needs to be modified
- Why the modification is necessary
- Expected result

### E. Recommended Improvements

List additional improvements that would increase framework stability,
maintainability, execution speed, and CI/CD reliability.

### F. Manual Validation Required

List anything that cannot be verified through static analysis and requires
actual execution, environment access, credentials, or manual confirmation.

### G. Final Pre-Push Checklist

- [ ] Framework configuration validation
- [ ] TypeScript compilation validation
- [ ] Dependency validation
- [ ] UI test validation
- [ ] API test validation
- [ ] Chromium execution validation
- [ ] Firefox execution validation
- [ ] WebKit execution validation
- [ ] GitHub Actions workflow validation
- [ ] Jenkins pipeline validation (if configured)
- [ ] Environment variable validation
- [ ] Reporting and artifact validation
- [ ] Git repository cleanliness
- [ ] No critical or unresolved high-severity issues

---

## 10. Important Instructions

- Analyze the entire framework before generating the final report.
- Do not focus only on recently modified files.
- Consider all existing UI, API, configuration, and CI/CD files.
- Do not assume that local execution success guarantees CI success.
- Do not modify, delete, or overwrite any existing files.
- Do not generate duplicate configuration files.
- Preserve the existing framework architecture and conventions.
- Provide technically accurate, actionable recommendations.
- Never report a test or pipeline as validated without actual execution
  evidence.
- Clearly separate static analysis findings from execution-verified findings.
- If any file or configuration is inaccessible, state it explicitly.

---

## Expected Outcome

A complete, file-wise CI/CD readiness assessment that identifies potential
failures before automation code is pushed to the Git repository.

The report must explain what is wrong, why it could fail, which files need
modification, and exactly what changes are recommended. The goal is to minimize
post-push CI/CD failures and keep improving the reliability and maintainability
of the Playwright automation framework.
