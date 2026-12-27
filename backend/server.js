import { app } from './src/app.js';
import { connectDatabase } from './src/config/db.js';

const port = process.env.PORT ?? 5000;

try {
  if ((process.env.JWT_SECRET ?? '').length < 32) {
    throw new Error('JWT_SECRET must have at least 32 characters. See .env.example.');
  }
  await connectDatabase(process.env.MONGODB_URI);
} catch (error) {
  console.error(`Could not start: ${error.message}`);
  process.exit(1);
}

app.listen(port, () => console.log(`Daymark is running at http://localhost:${port}`));
