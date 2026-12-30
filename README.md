# spec-guard-api

Catch breaking API changes before they reach production.

**[Try the live demo](https://spec-guard-api.onrender.com/)**

> **Status:** the CLI, web playground and GitHub Action work. Runtime validation is planned.

## The problem

A backend change renames `name` to `fullName`. The backend tests pass, but every client that still reads `name` breaks.

`spec-guard-api` compares two versions of an OpenAPI specification and reports the changes that could break existing consumers. It builds on [oasdiff](https://github.com/oasdiff/oasdiff) for the comparison.

## Features

- [x] **CLI** with JSON and Markdown reports
- [X] **Web playground** that runs a sample comparison in one click, with no account
- [x] **GitHub Action** that fails a pull request on breaking changes
- [ ] **Runtime validation** of API responses against their declared schemas

## Usage

### GitHub Action

Add `.github/workflows/api-check.yml` to your repository:

```yaml
name: API check
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: haifaabh/spec-guard-api@v1
        with:
          spec: openapi.yaml
```

The check compares the spec in the pull request with the one on the target branch, and fails on a breaking change. The spec must already exist on the target branch.

### CLI

Requires Node.js 22 or later and Docker. Both specs must be inside the project folder.

```bash
npm ci
npm run check -- examples/openapi-v1.yaml examples/openapi-v2.yaml markdown
```

The last argument is `text` (default), `json` or `markdown`. The command exits with code 1 when it finds a breaking change.

### Web playground

```bash
docker build -t spec-guard .
docker run --rm -p 3000:3000 spec-guard
```

Then open http://localhost:3000.
<img width="959" height="438" alt="image" src="https://github.com/user-attachments/assets/920abfc5-9c61-44f4-9903-79a3b98abfb9" />


## Roadmap

1. Comparison engine and example specifications
2. CLI and reports
3. Runtime validation
4. Web playground
5. GitHub Action
6. Documentation and first release

## License

MIT. See [LICENSE](LICENSE).
