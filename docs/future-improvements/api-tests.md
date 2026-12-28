# API integration test improvements

## Extract API test process management into a script

- Keep PostgreSQL provisioning, .NET setup, dependency restoration, builds, and database migrations in `.github/workflows/test-api.yml`.
- Create `scripts/run-api-tests.sh` to launch the compiled API, wait for an HTTP response with a bounded timeout, and run the compiled tests.
- Capture the API output, report it if startup or tests fail, and stop the API on script exit.
- Preserve the failing exit code for GitHub Actions when startup or tests fail.
