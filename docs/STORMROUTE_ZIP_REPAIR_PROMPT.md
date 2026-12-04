# StormRoute combined ZIP export — repair prompt

Prepared December 4, 2026. This is a prompt for work in the **StormRoute application repository**. It does not change application code in the Current & Craft marketing repository.

## Copy-ready prompt

Investigate and repair StormRoute's combined report ZIP download. Establish the actual cause from the application code and a reproducible failure before choosing a fix. Keep the change focused on report generation, packaging, and download handling.

### Confirmed observations

During an authorized public-app review on December 4, 2026:

- Application entry: `https://hydraulic-modeling.onrender.com/?licensed=1`.
- The built-in **Example project** control loaded **Example Commercial Site**. **Run All Scenarios** completed six scenarios without changing calculation inputs.
- In **Reports**, the default combined selection included **Permit report PDF**, **Storage/water-quality PDF**, and **Hydrograph CSV**.
- Selecting **Download ZIP** produced this exact visible message: **“Could not generate the reports: Server returned HTTP 500”**.
- A separate **Download PDF** for the permit report succeeded. A separate **Download CSV** for hydrograph data also succeeded.
- The published permit-report sample is 15 pages; its native **Engineer signature/seal block** option was unchecked. The combined-export failure's full option state was not recorded, so do not assume these two requests used identical options.
- The successful CSV contains 3,846 data rows, 12 columns, and six scenarios: `EX-5Y-1D`, `EX-25Y-3D`, `EX-100Y-3D`, `PR-5Y-1D`, `PR-25Y-3D`, and `PR-100Y-3D`.

The HTTP method, endpoint, request payload, response body, server traceback, deployed revision at the time of failure, and underlying cause were **not captured**. The separate **Storage/water-quality PDF** was not independently verified. Successful PDF and CSV downloads narrow the investigation; they do not prove that ZIP assembly itself is the failing component.

### Application repository confirmed later

Subsequent authenticated inspection of the existing Render service identified its source as [mplepera-ai/StormRoute](https://github.com/mplepera-ai/StormRoute), branch `main`, with Render root directory `app_server`. At that later inspection, Render showed `299ffd5e2950146ae39738252e9b0944adfbb693` as its last successfully deployed commit. This identifies the inspected deployment; it does **not** establish which revision produced the originally observed ZIP failure. Confirm the current source and deployed revision when reproducing the defect.

The branded entry `https://stormroute.currentandcraft.net/?licensed=1` was subsequently activated and verified over HTTPS. A check through that address loaded the built-in example, completed all six scenarios, and downloaded the standalone permit report as `example-commercial-site.pdf`. The original observation URL above is preserved as provenance. The combined ZIP failure remains unresolved and is still the subject of this repair prompt.

### Reproduce and locate the failure

1. Open `mplepera-ai/StormRoute` and read its development instructions; the inspected Render service runs from `app_server`. Confirm the repository and current deployment before tracing the export. `mplepera-ai/Current_and_Craft` is the marketing website, not the server implementation for this export. Do not edit that website as a substitute for fixing the application.
2. Identify the Reports UI, selected-output payload, download client, backend handler, individual report generators, and ZIP response path. Use the repository's existing environment and dependency versions.
3. Load the built-in example, run all six scenarios, then request the three selected outputs together. Record the current UI labels, request method/path, relevant payload fields, response status, and deployed/local revision. Keep project data, credentials, session tokens, and secrets out of logs and screenshots.
4. Correlate the failed request with the first server exception and full relevant traceback. Use existing runtime logs when available. If production logs are inaccessible, reproduce locally using the same supported runtime and report options. State any remaining environment gap instead of inventing a trace.
5. Run each of the three generators independently, especially the **Storage/water-quality PDF**, then test combinations that distinguish generation failures from packaging failures. Do not repeatedly retry the same failing production request without a new diagnostic reason.

### Investigate these possibilities; do not treat them as established causes

- A component generator may fail only for this example, a selected option, missing optional input, or the combined path. Compare the combined call arguments with those used by the working standalone exports. Check whether generators expect different data structures or result state.
- Check return contracts: bytes, text, filesystem paths, file-like objects, and missing values must not be confused. Confirm asynchronous work is completed before bundling, and do not include an HTML/JSON error response as a report file.
- For in-memory archives, verify stream positions, buffer ownership, ZIP finalization, and response lifetime. Ensure the archive is fully finalized before it is read or streamed. Avoid reusing or closing a component stream prematurely.
- For temporary files, verify unique per-request paths, file existence, write completion, cleanup timing, working-directory assumptions, and response streaming. Files must remain available until the response has finished. Concurrent requests must not overwrite, delete, or read one another's exports.
- Inspect names and extensions, duplicate archive entries, project names containing spaces or non-ASCII characters, and safe archive paths. Preserve readable names without allowing path traversal.
- Check any optional plot, image, font, storage/water-quality, or document dependency **that the actual code uses**. Preserve necessary diagnostics when a requested component cannot be generated.
- Compare local and deployed runtime limits only where evidence warrants it: dependencies, permissions, memory, timeouts, or process restarts. Render's ephemeral storage is a hosting consideration, not a proven explanation for this HTTP 500.

Prefer reusing the working report generators and fixing the faulty boundary. Avoid duplicating calculation or reporting logic to make the ZIP succeed.

### Required behavior

- A successful full-package request downloads a valid ZIP containing the two requested PDFs and the requested CSV, with nonempty, readable files and correct names, MIME type, and attachment headers.
- All requested components use the same completed model/result state. Preserve scenario names, project identity, numerical values, units, precision, report notices, and the user's selected report options.
- If a requested required component fails, do not present an incomplete package as a successful full export. Return an actionable error identifying the failed output, preserve the user's selections, and keep working standalone download paths available.
- If the existing product supports optional omissions or a partial-export mode, make every omitted item explicit in the UI and a package manifest. Do not introduce silent omission, empty placeholder PDFs, or a misleading success message. Without an established partial-export contract, fail the full package clearly.
- Distinguish expected missing-input or incomplete-run validation from unexpected server failures. The browser should show a useful message and recover to a usable state. Preserve detailed diagnostics in appropriate server logs, not in customer-facing stack traces.
- Preserve existing authentication, authorization, license/access behavior, project ownership, and error handling. Do not bypass access checks to make the download work. Pricing and a future subscription system are separate work.

### Scope boundaries

Do not change the solver, routing algorithms, rainfall assumptions, units, tolerances, engineering criteria, or model defaults. Do not suppress model warnings or edit sample values to hide the export failure. Do not claim this repair validates engineering results or permitting suitability.

Do not change DNS, hosting plans, billing, app access policy, or the marketing website. Add no paid service, scheduled workflow, keep-alive job, or new deployment workflow. Use local tests and existing approved checks. Keep the patch reviewable; explain any necessary dependency change rather than upgrading unrelated packages.

### Meaningful validation

1. **Original case:** reproduce the failure before the fix when possible, then export the built-in six-scenario example successfully with all three outputs. Open the downloaded ZIP, verify its integrity and expected entry set, parse both PDFs, and parse the CSV. A `200` response or ZIP filename alone is insufficient.
2. **Data fidelity:** compare the bundled outputs with standalone exports made from the same result state and options. Compare meaningful text, values, units, scenario coverage, and CSV contents. Do not require identical PDF bytes when generated metadata can differ. The captured CSV's headers are `scenario`, `condition`, `event`, `basin`, `time_hr`, `stage_ft`, `storage_ac_ft`, `inflow_cfs`, `offsite_discharge_cfs`, `onsite_disposal_cfs`, `interbasin_inflow_cfs`, and `interbasin_outflow_cfs`.
3. **Selection coverage:** test all-output, each standalone output, and the combinations affected by the diagnosed fault. Include the signature/seal option if the failure path depends on it. Preserve the existing behavior for an empty selection.
4. **Failure path:** deliberately cause one generator to fail in a controlled test. Confirm that the browser does not save an error page as a ZIP, the message identifies the problem, and a failed required output cannot masquerade as a complete bundle.
5. **State and lifecycle:** cover absent/incomplete results and the concrete buffer/tempfile fault found. If files or shared mutable state are involved, test two concurrent requests for isolation and cleanup. Use a filename case containing spaces/non-ASCII characters when relevant to the fix.
6. **Real browser download:** exercise **Download ZIP** in the supported browser, save and open the result, and confirm working individual PDF/CSV fallbacks. Verify that a failure leaves controls usable for a deliberate retry. Run existing authorization tests for the touched route, without weakening access rules.

Add focused regression tests for the demonstrated defect and the required failure behavior. Run the project's existing relevant tests. Do not expand into unrelated solver or platform testing.

### Deliver the repair with

- The confirmed root cause, supporting traceback/request evidence, and any unverified limitation.
- A concise explanation of changed files and why the fix belongs at that boundary.
- Reproduction steps before and after the fix.
- Test commands/results, the successful ZIP's entry list, and browser-download verification.
- Confirmation that calculations, units, access rules, standalone exports, and report options are preserved.
- Any remaining issue stated plainly; do not label the export fixed if only the error message changed.

## Evidence supplied with this prompt

The observations are recorded in [Phase 3](PHASE_3.md) and the authorized collection notes. The exact combined selection labels and error message were reconfirmed by the collecting reviewer from the existing review record; no server logs or endpoint trace were supplied.

- [Native permit-report sample](../assets/stormroute/example-permit-report.pdf): SHA-256 `0ac84d8f399569df8b4d3dcc9ecd349269c62b203fb8517fc0e0a85010be2b98`.
- [Native six-scenario CSV](../assets/stormroute/example-hydrographs.csv): SHA-256 `bc7d416252ad95f591279a284611ec689eadb7aaa78381588f9530c2a6a810a3`.

These are fictional built-in-example outputs for comparison. They are not application source code, a failing ZIP, a server traceback, or independent solver validation.
