# spec-guard-api

Catch breaking API changes before they reach production.

> **Status: work in progress.** The features below are planned for v1 and are not available yet.

## The problem

A backend change renames `name` to `fullName`. The backend tests pass, but every client that still reads `name` breaks.

`spec-guard-api` compares two versions of an OpenAPI specification and reports the changes that could break existing consumers. It builds on [oasdiff](https://github.com/oasdiff/oasdiff) for the comparison.

## Planned features

- [x] **CLI** with JSON and Markdown reports
- [X] **Web playground** that runs a sample comparison in one click, with no account
- [ ] **GitHub Action** that fails a pull request on breaking changes
- [ ] **Runtime validation** of API responses against their declared schemas

## Planned usage

```bash
npx spec-guard-api diff --base openapi-v1.yaml --head openapi-v2.yaml
```

The command exits with a non-zero code when it finds a breaking change, so CI can stop the merge.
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
