# Simple To-do API

A small Node.js and Express REST API. To-do items are saved to `todos.json` in this folder, which is created the first time an item is added.

## Run from the command line

Open this folder in VS Code, then open its integrated terminal and run:

```powershell
npm.cmd install
npm.cmd start
```

The service listens at `http://localhost:3000`. Press `Ctrl+C` in the terminal to stop it.

## API endpoints

| Method | URL | Purpose |
| --- | --- | --- |
| `GET` | `/todos` | List all to-do items |
| `GET` | `/todos/:id` | Get one item |
| `POST` | `/todos` | Create an item |
| `PUT` | `/todos/:id` | Replace an item's description, due date, and completion status |
| `DELETE` | `/todos/:id` | Delete an item |

Each item has an automatically assigned unique `id`, a non-empty `description`, a valid `dueDate` in `YYYY-MM-DD` format, and a boolean `completed` value. New items default to `completed: false`.

Example `POST /todos` JSON body:

```json
{
  "description": "Finish the assignment",
  "dueDate": "2026-12-20"
}
```

## Try it in Postman

With the server running, create requests using `http://localhost:3000` as the base URL:

1. Send `POST /todos` with the example JSON body above. Choose **Body → raw → JSON**. The response includes the assigned ID.
2. Send `GET /todos` to see all items, or `GET /todos/1` (use the ID from the POST response) to get one item.
3. Send `PUT /todos/1` with all three editable fields to update it:

   ```json
   {
     "description": "Finish the assignment",
     "dueDate": "2026-12-20",
     "completed": true
   }
   ```

4. Send `DELETE /todos/1` to remove it.

Invalid input returns `400`; a valid but unknown ID returns `404`.
