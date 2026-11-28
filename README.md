# cloudpilot-recovery-validation

Disposable application used to validate CloudPilot manual recovery end to end.

## Behavior

- Listens on `PORT` (default `3000`, matching CloudPilot's container port).
- `GET /health` returns `200 {"status":"healthy"}` when healthy and
  `503 {"status":"unhealthy"}` when intentionally unhealthy.
- `POST /__fail` flips the in-memory failure flag. It is accepted only from
  loopback (`127.0.0.1`/`::1`) and never restarts or terminates the process.
- Failure state is held only in process memory and resets to healthy when the
  process restarts.
- No credentials, no external services, runs as a non-root container user.

## Run locally

```
npm start
curl -i http://127.0.0.1:3000/health
curl -i -X POST http://127.0.0.1:3000/__fail
curl -i http://127.0.0.1:3000/health
```

## Build

```
docker build -t cloudpilot-recovery-validation .
```