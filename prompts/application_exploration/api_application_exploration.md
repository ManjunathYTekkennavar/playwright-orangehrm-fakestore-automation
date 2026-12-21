# API Application Exploration – Initial Assessment

## 1. Application Access Details

Provide the following information before starting. If any detail is not applicable, proceed with the available information.

| Field | Value |
|-------|-------|
| Application Name | [Enter Application Name] |
| API Type | [REST / GraphQL / gRPC / Other] |
| Base URL | [Enter API Base URL] |
| API Version | [e.g., v1 / v2] |
| Authentication Type | [Bearer Token / API Key / Basic Auth / OAuth 2.0 / None / Other] |
| Username | [Enter Username, if applicable] |
| Password | [Enter Password, if applicable] |
| API Key / Token | [Reference only — provide via secure method, never paste inline] |
| API Documentation | [Swagger URL / OpenAPI URL / Postman Collection / Documentation URL] |
| Additional Notes | [Enter any relevant context] |

> Never expose credentials, tokens, API keys, passwords, cookies, or any sensitive value in the exploration report. Reference them by variable name only.

---

## 2. Objective

Before designing or building an API test automation framework, perform a thorough and systematic exploration of the API application. The goal is to build a complete technical understanding of the API's available endpoints, HTTP methods, authentication requirements, request and response structures, status codes, error handling, and business workflows.

The findings from this exploration will be used in the next phase to:

- Design the API automation framework architecture.
- Define route and endpoint constants.
- Create JSON schema validation files.
- Plan API test scenario coverage.
- Design test data and payload generation strategy.
- Determine authentication and session handling approach.
- Identify API dependencies and execution sequences.

This activity is strictly limited to API exploration through read-only operations and documentation analysis. No state-changing API requests and no automation development are permitted at this stage.

---

## 3. Exploration Instructions

Work through every section below in order. Do not skip sections. Mark any section as partially explored or inaccessible if it cannot be completed, and document the reason.

---

### Section A — API Documentation and Discovery

Before executing any requests, gather and analyse all available API documentation.

1. Access the available documentation sources:
   - Swagger UI or OpenAPI specification.
   - Postman collection or environment files.
   - API reference documentation pages.
   - README files or inline code documentation.
   - Changelog or versioning notes.

2. From the documentation, extract:
   - API name and purpose.
   - Base URL and API version prefix.
   - Authentication mechanism and token format.
   - Complete list of available resource groups or modules.
   - Complete list of documented endpoints with HTTP methods.
   - Request and response structure for each endpoint.
   - Documented status codes and error formats.
   - Rate limiting, throttling, or usage restrictions.
   - Pagination strategy (page-based, offset-based, cursor-based).
   - Filtering and sorting capabilities.
   - Any API-specific conventions (e.g., camelCase vs snake_case fields, ISO date formats).

3. Identify gaps between documentation and actual behaviour where observable from safe GET requests.

> Do not assume an endpoint exists without documentation or verified evidence from a safe request.

---

### Section B — Authentication and Authorization Analysis

Understand the API's authentication and authorization mechanism before accessing any protected endpoints.

1. Identify the authentication type:
   - No authentication required.
   - API key (header or query parameter).
   - Basic authentication (username:password Base64-encoded).
   - Bearer token (JWT or opaque token).
   - OAuth 2.0 (authorization code, client credentials, password grant).
   - Session cookie.
   - Other mechanism.

2. Document the authentication workflow:
   - Which endpoint generates or retrieves a token (login endpoint, token endpoint).
   - Required request fields for authentication.
   - Expected response structure from the authentication endpoint.
   - Token field name in the response (e.g., `token`, `access_token`, `jwt`).
   - Token format and structure (JWT, opaque, UUID).
   - How the token is passed in subsequent requests (Authorization header, query parameter, cookie).
   - Token expiry behaviour (documented expiry time, refresh mechanism).
   - Refresh token workflow, if applicable.

3. Document authorization behaviour:
   - Which endpoints require authentication.
   - Which endpoints are publicly accessible without authentication.
   - Role-based access restrictions, if applicable.
   - Expected HTTP status code when authentication is missing (typically 401).
   - Expected HTTP status code when authorization is insufficient (typically 403).
   - Response body structure for authentication and authorization errors.

4. Perform authentication using the provided credentials and obtain a valid token for subsequent exploration.

> Never expose the actual token value, API key, or credentials in the exploration report. Reference them by variable name (e.g., `$AUTH_TOKEN`).

---

### Section C — Endpoint Inventory

Systematically identify and document every available endpoint.

For every endpoint, capture the following:

| Field | Description |
|-------|-------------|
| Endpoint Name | A meaningful name (e.g., Get All Products) |
| HTTP Method | GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS |
| Endpoint URL | Full path relative to the Base URL |
| Resource Group | The module or resource this endpoint belongs to |
| Purpose | What this endpoint does |
| Authentication Required | Yes / No / Conditional |
| Path Parameters | Names, types, and descriptions |
| Query Parameters | Names, types, required/optional, and descriptions |
| Request Body | Required / Optional / Not applicable |
| Response Format | JSON / XML / Plain text / Other |
| Primary Status Codes | Expected codes for success and common failures |
| Dependencies | Other endpoints that must be called first |

Group endpoints by resource or module. Within each group, order them by HTTP method: GET → POST → PUT/PATCH → DELETE.

---

### Section D — Request Structure Analysis

For every endpoint that accepts a request body, document the full request structure.

#### Required for Each Endpoint

1. **HTTP Method** and endpoint URL.
2. **Required Headers:**
   - `Content-Type` (e.g., `application/json`)
   - `Accept` (e.g., `application/json`)
   - `Authorization` header format (e.g., `Bearer {token}`)
   - Any custom headers required.
3. **Path Parameters:**
   - Parameter name, data type, and example value.
4. **Query Parameters:**
   - Parameter name, data type, required or optional, default value, and example value.
5. **Request Body:**
   - Full JSON structure with field names.
   - Data type for each field (string, integer, number, boolean, array, object).
   - Required vs optional fields.
   - Nested object and array structures.
   - Acceptable values or enum options.
   - Field constraints (minimum, maximum, length, format).
   - Default values, if documented.

> Use documented examples or safely retrieved data to describe request structures. Do not fabricate field names, types, or structures.

> Do not execute POST, PUT, PATCH, or DELETE requests to discover request structures. Use the available documentation and specifications.

---

### Section E — Response Structure Analysis

For every endpoint, document the full response structure returned by safe GET requests and from API documentation.

#### Required for Each Endpoint

1. **HTTP Status Code** for successful response.
2. **Response Headers:**
   - `Content-Type`
   - `Cache-Control`
   - Any relevant custom headers.
3. **Response Body Structure:**
   - Top-level field names and data types.
   - Nested object structures.
   - Array field names, element types, and structure.
   - Nullable fields.
   - Optional fields.
   - Identifier fields (id, uuid, slug).
   - Timestamp fields and their format (ISO 8601, Unix timestamp).
   - Relationships to other resources (foreign keys, nested resource objects).
4. **Pagination Structure** (if applicable):
   - Pagination fields in the response (e.g., `total`, `limit`, `skip`, `page`, `pages`, `nextCursor`).
   - How to request the next page.
5. **Empty Response Behaviour:**
   - What is returned when no records match (empty array, 404, 204).
6. **Error Response Structure:**
   - Error status code.
   - Error response body field names (e.g., `message`, `error`, `code`).
   - Format consistency across different error types.

> Use actual responses from safe GET requests. Do not fabricate response examples. Redact any personal data or sensitive values before including examples in the report.

---

### Section F — API Behaviour Verification

Verify actual API behaviour using only safe, read-only GET requests (or equivalent read-only operations for non-REST APIs).

For each resource group, perform and document the following where safely executable:

#### Successful Retrieval
- Execute a GET request to the collection endpoint.
- Record the actual HTTP status code returned.
- Record the actual response structure.
- Verify the response matches the documented structure.

#### Pagination
- Execute a paginated GET request (e.g., with `limit` and `skip` or `page` parameters).
- Record how pagination metadata is returned.
- Verify navigation to subsequent pages.

#### Filtering and Sorting
- Execute a filtered GET request (e.g., with a category, date range, or status filter).
- Execute a sorted GET request (e.g., sorted by a field in ascending or descending order).
- Record which filter and sort parameters are supported.
- Verify the response reflects the applied filter and sort.

#### Single Resource Retrieval
- Execute a GET request for a specific resource by ID.
- Record the response structure for a single resource.
- Verify field completeness compared to the collection response.

#### Non-existent Resource
- Execute a GET request for a resource ID that does not exist (e.g., `/products/9999999`).
- Record the actual HTTP status code (expected: 404).
- Record the error response body structure.

#### Invalid Parameters
- Execute a GET request with an invalid query parameter value (e.g., `?limit=abc`).
- Record the actual HTTP status code and error response structure.

#### Unsupported Method
- Identify the expected behaviour when an unsupported HTTP method is used on an endpoint.
- Record from documentation or observe from safe method discovery (HEAD or OPTIONS).

> Only execute the safe read-only verifications listed above. Do not execute POST, PUT, PATCH, DELETE, or any other state-changing request during exploration.

---

### Section G — API Dependencies and Workflow Analysis

Identify how endpoints are connected and what execution sequences are required.

1. **Resource Relationships:**
   - Which resources reference other resources (e.g., a Cart references a User and Products).
   - Required identifiers that must be retrieved from one endpoint before calling another.

2. **Authentication Dependencies:**
   - Which endpoints require a token obtained from the authentication endpoint.
   - Token scope restrictions, if observable.

3. **Retrieval Sequences:**
   Document the required call sequence for common read-only workflows:

   | Workflow Name | Business Purpose | Step 1 | Step 2 | Step 3 | Dependency |
   |---|---|---|---|---|---|
   | [Name] | [Purpose] | [Endpoint] | [Endpoint] | [Endpoint] | [What is passed between steps] |

4. **CRUD Dependency Chain (documentation only):**
   For resources that support full CRUD, document the logical dependency order:
   - Create → Read → Update → Delete.
   - Which response fields from Create are required by Update and Delete.
   - Resource lifecycle and state transitions.

5. **Pagination Workflow:**
   - How to retrieve all pages of a paginated resource.
   - Fields used to determine if more pages exist.
   - How to construct the next page request.

---

## 4. Exploration Restrictions

This is a read-only, observation-only activity. All of the following restrictions apply without exception.

### File and Project Restrictions
- Do not create, modify, rename, or delete any files or folders in the local project workspace.
- Do not install or uninstall any software, packages, or dependencies.
- Do not modify any configuration files, Postman collections, or API definitions.

### API Data Restrictions
- Do not create any application records (no POST requests).
- Do not update any existing records (no PUT or PATCH requests).
- Do not delete any records (no DELETE requests).
- Do not trigger payments, transactions, emails, SMS, notifications, or external integrations.
- Do not modify application configurations, roles, or permissions via the API.
- Do not execute bulk import, batch, or destructive operations.
- For GraphQL APIs: execute only read-only queries. Do not execute mutations.
- For other API types: use the equivalent safe, read-only operations.

Authentication requests and read-only GET requests are permitted when authorized by the provided credentials.

### Automation Development Restrictions
- Do not write API automation scripts, test cases, or test suites.
- Do not create route files, schema files, test data files, or utility files.
- Do not generate framework configuration or Playwright configuration.
- Do not implement any automation framework component.

### Security Restrictions
- Use only the provided credentials and authorized endpoints.
- Do not attempt to access resources beyond the scope of the provided credentials.
- Do not attempt authentication bypass, SQL injection, parameter tampering, or any exploit.
- Do not perform brute-force or high-volume requests.
- Do not expose token values, API keys, passwords, or personal data in the report.
- Redact all sensitive values from request and response examples before including them in the report.

> If an endpoint's behaviour cannot be safely verified through a read-only request, document it from the API documentation rather than executing a state-changing request.

---

## 5. Expected Exploration Report

After completing the exploration, provide the following structured report directly in the conversation. Do not create any files.

---

### A. API Application Overview

| Field | Detail |
|-------|--------|
| Application Name | |
| API Base URL | |
| API Type | |
| API Version | |
| Authentication Mechanism | |
| Documentation Available | |
| Total Resource Groups Identified | |
| Total Endpoints Identified | |

---

### B. Authentication Summary

| Field | Detail |
|-------|--------|
| Authentication Type | |
| Login / Token Endpoint | |
| Token Field Name in Response | |
| Token Header Name | |
| Token Format | |
| Token Expiry | |
| Refresh Mechanism | |
| Public Endpoints | |
| Protected Endpoints | |
| Auth Error Status Code | |
| Auth Error Response Format | |

> Do not include actual token values or credentials.

---

### C. Complete Endpoint Inventory

| Module | Endpoint | HTTP Method | URL | Purpose | Auth Required |
|--------|----------|-------------|-----|---------|---------------|
| [Module] | [Name] | GET | [/path] | [Purpose] | Yes / No |

List all endpoints grouped by module. Include every endpoint identified from documentation and safe exploration.

---

### D. Detailed Endpoint Documentation

For every endpoint provide:

#### [Module] — [Endpoint Name]

| Field | Detail |
|-------|--------|
| HTTP Method | |
| URL | |
| Purpose | |
| Authentication Required | |
| Required Headers | |
| Path Parameters | |
| Query Parameters | |
| Request Body Fields | |
| Response Status (Success) | |
| Response Body Structure | |
| Error Status Codes | |
| Error Response Structure | |
| Dependencies | |

Provide a representative request and response example (with sensitive data redacted).

---

### E. Verified Behaviour Summary

For each resource group, document the actual behaviour observed from safe GET requests:

| Resource | Endpoint | Expected Status | Actual Status | Matches Docs | Notes |
|----------|----------|----------------|--------------|--------------|-------|
| Products | GET /products | 200 | 200 | Yes | Returns array of 20 items |
| Products | GET /products/9999 | 404 | 404 | Yes | Returns `{ message: "..." }` |

---

### F. Pagination and Filtering Behaviour

| Resource | Pagination Type | Pagination Fields | Filter Parameters | Sort Parameters | Notes |
|----------|----------------|------------------|------------------|----------------|-------|

---

### G. Response Field Reference

For each resource, provide a field-level reference of the response structure:

#### [Resource Name] Response Fields

| Field Name | Data Type | Required | Description | Example Value |
|------------|-----------|----------|-------------|---------------|
| `id` | integer | Yes | Unique identifier | `1` |
| `title` | string | Yes | Resource title | `"Example"` |

---

### H. API Business Workflows

For each important workflow documented from exploration:

| Field | Detail |
|-------|--------|
| Workflow Name | |
| Business Purpose | |
| Endpoint Sequence | Step 1 → Step 2 → Step 3 |
| Data Passed Between Steps | |
| Expected Outcome | |

---

### I. Error Response Reference

| Scenario | HTTP Status | Error Response Structure | Error Message Example |
|----------|-------------|--------------------------|----------------------|
| Unauthenticated request | 401 | `{ "message": "..." }` | `"Unauthorized"` |
| Resource not found | 404 | `{ "message": "..." }` | `"Resource not found"` |
| Invalid parameter | 400 | `{ "message": "..." }` | `"Invalid value"` |
| Server error | 500 | `{ "message": "..." }` | `"Internal server error"` |

---

### J. Exploration Limitations

| Item | Description |
|------|-------------|
| Undocumented endpoints | [Endpoints with no documentation] |
| Inaccessible endpoints | [Endpoints returning 401 / 403 / 404 unexpectedly] |
| State-changing endpoints not explored | [POST / PUT / PATCH / DELETE not executed] |
| Documentation gaps | [Missing request / response documentation] |
| Inconsistencies found | [Differences between documentation and actual behaviour] |
| Rate limiting encountered | [Any throttling observed] |
| Endpoints requiring unavailable data | [Endpoints requiring IDs only obtainable via POST] |

---

### K. Exploration Completion Summary

| Metric | Count |
|--------|-------|
| Resource groups identified | |
| Total endpoints identified | |
| Endpoints fully explored | |
| Endpoints explored from documentation only | |
| Endpoints inaccessible | |
| Endpoints not explored (state-changing) | |
| Remaining exploration gaps | |

Do not mark exploration as complete if documented and accessible endpoints remain unexplored.

---

## 6. Final Instructions

The API application is provided at this stage solely to establish a thorough technical understanding before framework design begins.

The findings from this exploration will drive:
- API route and endpoint constant design.
- JSON schema creation for response validation.
- API test scenario planning.
- Payload generation strategy.
- Authentication handling approach.
- Test data and test state management.
- API automation framework architecture.

**At this stage, do the following:**
- Explore the API systematically following every section above.
- Execute only safe, read-only GET requests (or equivalent).
- Document all findings in the structured report format defined in Section 5.
- Report directly in the conversation — do not create files.

**Do not do any of the following at this stage:**
- Execute POST, PUT, PATCH, or DELETE requests.
- Write automation scripts or API test cases.
- Create route files, schema files, or utility files.
- Implement framework components.
- Modify application data.
- Create or modify project files.
