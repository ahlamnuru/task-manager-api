# task-manager-api

The backend for a small team task board, built with Express 5 and Node.js. Projects hold tasks, tasks move through a workflow, and you can search, filter, sort and page through them. It's my second backend project in the Shiera mentorship.

Data is saved to a JSON file, so it survives a restart. Express is the only dependency.

## Running it

You need Node 20.6 or newer (for `--env-file`) and pnpm.

```bash
pnpm install
```

Create a `.env` file in the project root:

```
PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json
```

Then start it:

```bash
pnpm dev
```

The `data/` folder and `.env` are not in git. The data file is created the first time something is saved.

## Endpoints

Routes marked **key** need an `x-api-key` header that matches `API_KEY`.

| Method | Path | What it does |
|---|---|---|
| GET | `/health` | Says the API is up, and for how long |
| GET | `/projects` | List projects |
| POST | `/projects` | Create a project |
| GET | `/projects/:projectId` | One project, with task counts per status |
| PATCH | `/projects/:projectId` | Rename a project |
| DELETE | `/pr