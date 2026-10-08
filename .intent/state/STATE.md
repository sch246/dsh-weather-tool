# Weather tool intent

Status: user-grounded draft with a reusable installation route and pending real-query acceptance evidence. Retained alpha.2 and earlier records are historical compatibility evidence, not the current target or proof of an installed realization.

## Map entry

Use the [installation and maintenance route](#installation-and-maintenance-route) and [removal route](#removal-route) for the selected deployment. The existing protocol 0.2 selection remains unchanged.

## Intent

Provide a small DeepSeek Harness plugin that lets the model query QWeather for current conditions and a three-day forecast without placing deployment identity or personal information in the repository.

## Desired effects

- Register one model-facing `get_weather` tool in the selected DSH profile.
- Accept an optional city name, coordinates, or QWeather LocationID; use a locally configured default when omitted.
- Return current conditions and include the three-day forecast when it is available.
- Preserve a successful current observation when only the forecast request fails.
- Own registration for exactly the plugin lifecycle so disable, reload, and uninstall do not leave a stale tool.

## Observable acceptance

- `WEATHER-001`: With valid profile-local configuration, `get_weather` returns current conditions for an explicit location and for the configured default.
- `WEATHER-002`: A forecast failure still returns the successful current conditions; a city lookup or current-weather failure returns a bounded Chinese error result.
- `WEATHER-003`: Missing or invalid required configuration fails visibly before a working tool is exposed. Disable, reload, and uninstall release the registration so no stale `get_weather` tool remains.
- `WEATHER-004`: The package installs through a DSH bundle link without modifying Harness source; composed config contains the package entry and profile-local override, and uninstall removes the bundle registration without deleting credentials.
- `WEATHER-005`: Repository history contains no real API host, account identifier, private key or key path, precise deployment location, real query fixture, or captured deployment response.

## Installation and maintenance route

The Host-only runtime package is [`packages/dsh-weather-tool`](../../packages/dsh-weather-tool/package.json), with its [Bundle](../../packages/dsh-weather-tool/cordis.patch.yml) and [runtime](../../packages/dsh-weather-tool/index.mjs). The root is a private development workspace; `.intent/`, AGENTS, scripts, and tests remain there. It has no generated client catalog, browser build, or Harness source patch.

From the repository root, `node scripts/plugin.mjs setup` and `node scripts/plugin.mjs inspect` report local paths and missing environment values without invoking DSH or mutating a profile. For an authorized install, select all three target values explicitly:

```sh
export DSH_CHECKOUT=/absolute/path/to/deepseek-harness
export DSH_HOME=/absolute/path/to/dsh-home
export DSH_PROFILE=web
node scripts/plugin.mjs setup --install
```

The checkout must contain `apps/cli/lib/bin.js`; Home must be an existing absolute directory. [Setup](../../scripts/plugin.mjs) calls this built CLI directly with `plugin --profile "$DSH_PROFILE" add <absolute-repository>/packages/dsh-weather-tool`. It does not provision QWeather, supply configuration, query weather, build Harness, or restart a service. `bash scripts/setup.sh --install` is an equivalent wrapper; Windows can use the Node entry after setting the same environment variables.

Existing profile dependencies linked to the repository root must be re-registered from `packages/dsh-weather-tool` before this revision is activated. Preserve the local override and credentials. Verify the profile dependency, lockfile, resolved package link and Bundle membership together; ensure no second `get_weather` owner remains. No root forwarding runtime is provided.

Supply an id-targeted `weather-tool` override in that profile's local `cordis.patch.yml` using the [configuration example](../../README.md#install). Required fields are `apiHost` (hostname without scheme/path), `keyId`, `projectId`, `privateKeyFile` (Ed25519) and `defaultLocation`; optional `timeoutMs` defaults to 15000 and must be at least 1000. Use an absolute private-key path readable by the service account. Configure before the next load because the shipped empty config deliberately fails at load. Retain the real values only in the profile and private evidence.

Check dependency, profile lockfile, resolved link, Bundle membership and composed override together. A registered package with missing configuration is not an installed working tool. If CLI or tool-definition APIs change upstream, inspect current bundle loading, tool output and disposer APIs and adapt this small Host entry. Do not introduce a source patch or browser bundle merely to preserve old implementation details.

For runtime changes, `node --test` exercises the synthetic mechanical checks already supplied; select additional checks for the changed behavior rather than treating that suite as semantic authority. Through the composed real profile, observe explicit/default location success, optional-forecast degradation, visible bad-config failure and disable/reload cleanup against WEATHER-001–005. Avoid publishing real query/output fixtures. A documentation-only map update is verified with JSON and link checks and does not require a real query.

## Removal route

Remove only the local override for row `weather-tool`, then use the same explicit `DSH_CHECKOUT`, `DSH_HOME`, and `DSH_PROFILE` values:

```sh
node scripts/plugin.mjs remove --remove
```

The operation calls the selected built CLI with `plugin --profile "$DSH_PROFILE" remove dsh-weather-tool`. Without `--remove`, the command only inspects. [Remove](../../scripts/remove.sh) and the retained [uninstall alias](../../scripts/uninstall.sh) require the same flag. The CLI owns package and Bundle removal; scripts do not edit overrides or delete credentials. Confirm the package is absent from profile resolution and Bundle membership and that a newly loaded profile exposes no stale `get_weather`. Preserve private keys and unrelated local configuration. Activate through the selected profile's managed service only when separately authorized.

## Constraints and permissions

- QWeather account identity, credentials, private-key bytes and paths, default locations, queries, and captured results remain profile-local and outside Git.
- Missing or invalid required configuration fails during plugin load; do not silently register a non-working tool.
- Installation, restart, publication, and remote repository creation require user authority. The user authorized extraction and repository creation in the source record.
- Do not introduce a Harness source patch or a client bundle for this Host-only tool.
- STATE and real profile observations own behavior acceptance. Type checking, builds, and focused implementation checks are mechanical evidence only and do not independently accept the tool behavior.

## Non-goals

This package is not a general weather-provider abstraction, a browser weather panel, a credential manager, or a QWeather account provisioning tool. It does not persist query history or infer the user's location.

## Implementation hints

An import-free ESM entry can register a plain DSH tool definition and avoid unpublished Harness workspace dependencies. A profile bundle supplies the plugin identity while an id-targeted profile override supplies deployment configuration.

The optional `dsh-tools` peer pins the inspected Harness 0.2.1-alpha.1 API without adding an imported runtime dependency. Native Harness compatibility checks own version admission. Each QWeather request combines caller cancellation with the configured timeout; cancellation rejects the call while an ordinary forecast error preserves current conditions.

## Target adaptation

Use clean reconstruction when the selected Harness changes: read current STATE, inspect the target's native Bundle loader, tool output validation and effect disposer, then implement these effects against those APIs. Treat historical locks, installers and version guards as implementation evidence. Keep an incompatible install blocked until a replacement passes focused checks and an isolated profile transaction; do not remove a guard to force an old implementation onto a new Host. Prefer native APIs and retire superseded responsibilities rather than retaining a second registration or source patch.

Validate a candidate with an explicit checkout and private Home before installation on a managed profile. Verify the package dependency, root lock importer, node_modules realpath, Bundle count and composed override together; boot the exact candidate through a supported `dsh` profile. Observe real explicit/default queries privately when credentials are available, and record unperformed acceptance without publishing locations or responses. Remove through the same CLI transaction and confirm credentials survive. Source adaptation does not authorize managed-service activation.

## Target conditions and open evidence

The Host-only contribution requires no Harness source patch or browser client. The alpha.2 target and candidate 1 bind historical compatibility and deployment evidence; neither selects the target for a later operation. This source targets Harness 0.2.1-alpha.1 at `5badb15009ae1756c3afe0ae0cef1faafc290ccc`. Native Harness compatibility checks enforce the exact peer during installation and boot. Inspect the selected Host's Bundle and tool-registration APIs before installation. Linked-package resolution, profile-local override, composed configuration, explicit and default real queries, forecast degradation, lifecycle-owned registration, and credential-preserving uninstall require observation on the selected deployment.

Default inspection compares the selected profile dependency with its exact root lock importer, checks the installed package realpath and identity and the Bundle count, and checks transaction completion. Installation consistency and matching this candidate package path are separate observations. After a successful CLI transaction, setup requires both consistency and this candidate path; removal requires all installation records to be absent. Any mismatch fails the command. This plugin owns no Host patch receipt. Missing target variables report not-inspected; the lock reader uses the selected checkout CLI's installed js-yaml dependency.

## Maintenance verification

Confirmed product behavior is maintained in this map. Do not regenerate a parallel UI, routing or service-workflow test suite from it. Use direct observation for the affected interaction; retain only useful external-contract, artifact-compatibility and mechanical-integrity checks, selecting them when that surface changes. The root manifest lists any retained check entry; it is not a mandatory maintenance gate. [The cleanup record](../logs/2026-09-08-test-authority-cleanup.md) explains the selection and what was actually checked.
