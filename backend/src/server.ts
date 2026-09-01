import app from "./app";
import { connectToDatabase } from "./config/database";
import { env } from "./config/env";
import { createCollectionIfNotExists } from "./services/db.service";


const PORT = env.PORT;

async function startServer() {
  await connectToDatabase();
  // await createCollectionIfNotExists();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
