const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Note } = require('./models/Note');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DEMO_NOTES = [
  {
    title: 'Welcome to NoteNest',
    content: `# Welcome to NoteNest!

NoteNest is a **smart note-taking application** built with React, Express, MongoDB, and Socket.IO.

### Key Highlights
- **Real-time sync**: Open two browser tabs and watch edits appear instantaneously.
- **Markdown support**: Write headings, *italics*, **bold**, lists, links, and \`code blocks\`.
- **Instant Export**: Download your notes as a clean **PDF** or **.md** file.

\`\`\`javascript
console.log("Happy note-taking with NoteNest!");
\`\`\``,
    tags: ['Welcome', 'Guide'],
    colour: '#FFF0D9',
    pinned: true,
  },
  {
    title: 'Daily Routine',
    content: `# Daily Routine

- Wake up early at 6:30 AM.
- Morning exercise & hydration.
- Attend college lectures and lab sessions.
- Complete assignments and review notes.
- Evening reading before sleep.`,
    tags: ['Personal', 'Daily'],
    colour: '#E4F3F1',
    pinned: true,
  },
  {
    title: 'AI-Assisted Software Dev Lab Notes',
    content: `## Program 08 Checklist

1. Set up React + Vite frontend with Deep Burgundy & Warm Cream theme.
2. Build Express REST API with Mongoose validation.
3. Integrate Socket.IO for live cross-tab synchronization.
4. Implement Markdown preview & PDF/MD export.
5. Deploy as a single Render Web Service.`,
    tags: ['College', 'Project', 'Lab'],
    colour: '#FDE8EE',
    pinned: false,
  },
  {
    title: 'Weekend Reading List',
    content: `Books and articles to explore this weekend:

- *Designing Data-Intensive Applications* – Chapter 5
- [MongoDB Atlas Best Practices](https://www.mongodb.com/docs/atlas/)
- Clean Architecture notes for Node.js services`,
    tags: ['Reading', 'Personal'],
    colour: '#F0EBFA',
    pinned: false,
  },
];

const seedDatabase = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed database without a valid MONGODB_URI.');
    process.exit(1);
  }

  try {
    const existingCount = await Note.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already contains ${existingCount} note(s). Skipping seed.`);
    } else {
      await Note.insertMany(DEMO_NOTES);
      console.log(`Successfully seeded ${DEMO_NOTES.length} demo notes.`);
    }
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
