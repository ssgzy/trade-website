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

## Source Reconstruction

Editable source has been rebuilt under:

```text
frontend/
backend/
```

The reconstruction is API- and workflow-oriented rather than a byte-for-byte decompilation. It uses the recovered manifests, Maven metadata, class list, seed JSON, and memory notes to restore the project as a maintainable source tree.

Verified locally:

```text
backend: mvn -DskipTests package
frontend: npm run typecheck && npm run build
```

## Known Gaps

- `trade-images.tar` is intentionally not committed because it is too large for normal GitHub use.
- Raw assistant transcripts are not committed because they can contain private local context.
- The frontend visual implementation is a clean reconstruction and may differ from the recovered compiled UI in smaller details.
- Automated tests and CI still need to be added.

## Best Next Step

Use the reconstructed source as the active development path. Keep `docker-recovery/` as the reference artifact until visual parity and automated coverage are sufficient.
