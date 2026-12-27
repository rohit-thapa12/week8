# Database and token setup

## 1. Choose a MongoDB server

**A. MongoDB is installed on your computer.** It normally runs at `mongodb://127.0.0.1:27017`. Nothing else to do.

**B. MongoDB is not installed.** Run this inside `backend` in a second terminal and leave it open. The first start downloads MongoDB, and data is kept in `backend/data`.

```
npm run db
```

**C. MongoDB Atlas (cloud).** Create a free cluster, add a database user, allow your IP address under *Network Access*, and copy the connection string from *Connect > Drivers*. Add the database name before the `?`.

## 2. Create the token key

`JWT_SECRET` signs every login token. Anyone who knows it can create valid logins, so make your own:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. Set the environment variables

Copy `backend/.env.example` to `backend/.env`:

| Variable | Meaning | Example |
| --- | --- | --- |
| `PORT` | Port of the app | `5000` |
| `MONGODB_URI` | Database address | `mongodb://127.0.0.1:27017/daymark` |
| `JWT_SECRET` | Key from step 2, at least 32 characters | |

On a public server, also set `NODE_ENV=production`. The login cookie is then sent only over HTTPS.

`.env` is ignored by Git. Changing `JWT_SECRET` logs everyone out.

## 4. Start and check

```
npm start
```

A working setup prints:

```
Connected to MongoDB database "daymark"
Daymark is running at http://localhost:5000
```

The server refuses to start if the key is missing or too short, or if MongoDB cannot be reached.

## Proof of the initialized database

After signing up and adding tasks on the website, these documents were read directly from MongoDB:

```
daymark.users   indexes: _id_, email_1 (unique)
{
  _id: ObjectId('6b31408c2b97873651602469'),
  name: 'Rohit',
  email: 'demo1798389900147@example.com',
  passwordHash: '$2b$12$...',
  createdAt: 2026-12-27T16:45:00.498Z,
  updatedAt: 2026-12-27T16:45:00.498Z
}

daymark.tasks   indexes: _id_, owner_1
{
  _id: ObjectId('6b3140a02b97873651602472'),
  owner: ObjectId('6b31409e2b9787365160246d'),
  title: 'Finish the database chapter',
  description: 'Read sections 4.1 to 4.3 and take notes',
  isCompleted: false,
  dueDate: 2027-01-15T00:00:00.000Z,
  createdAt: 2026-12-27T16:45:20.948Z,
  updatedAt: 2026-12-27T16:45:20.948Z
}
```

Only a hash of the password is stored (shortened here). `owner` links each task to its account. The two samples come from different test accounts.

## If it does not start

| Message | Solution |
| --- | --- |
| `JWT_SECRET must have at least 32 characters` | See step 2 |
| `MONGODB_URI is not set` | Copy `.env.example` to `.env` |
| `connect ECONNREFUSED` | MongoDB is not running, see step 1 |
| `EADDRINUSE` | Another program uses the port, change `PORT` |
