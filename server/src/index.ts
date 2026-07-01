import { createApp } from "./app";
import { migrate } from "./db/migrate";

const PORT = Number(process.env.PORT) || 3001;

migrate();

const app = createApp();
app.listen(PORT, () => {
  console.log(`Workout planner API listening on http://localhost:${PORT}`);
});
