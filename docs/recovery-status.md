# Recovery Status

The original Google Drive project folder was found in Trash, but its folder contents were empty. The usable recovery source is the local Docker image cache on the Mac.

## Recovered Docker Images

```text
trade-frontend:prod
trade-backend:prod
```

The images were built for `linux/arm64`, matching the Raspberry Pi target.

## Extracted Artifacts

```text
docker-recovery/frontend-app
docker-recovery/backend-app.jar
docker-recovery/trade-images.tar  # local only, ignored by git
```

The frontend artifact is a Next.js standalone production output. It contains compiled server chunks, static assets, `server.js`, and a `package.json`. It is not the original TypeScript source tree.

The backend artifact is a Spring Boot executable jar. Extracted resources and class listings are under `recovered/backend/`.

## Known Gaps

- Original frontend `app/`, `components/`, `lib/`, `data/`, and config source files are not fully restored.
- Original backend Java source files are not restored yet.
- `trade-images.tar` is intentionally not committed because it is too large for normal GitHub use.
- Raw assistant transcripts are not committed because they can contain private local context.

## Best Next Step

Use the recovered runtime to keep the system deployable, then rebuild clean source directories incrementally:

```text
frontend/
backend/
```

The memory files under `docs/memory/` contain the highest-signal implementation notes for that reconstruction.

