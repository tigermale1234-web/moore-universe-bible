# Moore Universe Bible 📚✨

A comprehensive database and archive system for Mariah Tyler Moore's creative works, powered by Google Gemini AI for intelligent document analysis and extraction.

## Features

- **Smart Document Processing**: Upload .docx, .pdf, .jpg, or .png files and let AI extract characters, locations, timeline events, and metadata
- **D&D-Level Character Sheets**: Full character profiles including physical descriptions, personality traits, motivations, flaws, backstory, and more
- **DM-Guide Locations**: Detailed location entries with sensory details, atmosphere, history, dangers, and secrets
- **Timeline Events**: Chronicle significant events with participants, consequences, and story significance
- **Cross-Work Connections**: Track how characters and locations appear across multiple works
- **Role-Based Access**: Granular permissions for editors, co-authors, sensitivity readers, and agents
- **Wizard-Guided Review**: A friendly wizard character guides you through reviewing AI extractions

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **AI**: Google Gemini 1.5 Pro for document analysis
- **File Processing**: Mammoth (docx), Gemini Vision (pdf, images)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account with a project created
- A Google AI Studio API key

### Installation

1. **Clone or copy the project files to your local machine**

2. **Install dependencies**:
   ```bash
   cd moore-universe-bible
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file with:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Run the database schema**:
   - Go to your Supabase dashboard → SQL Editor
   - Run the contents of `supabase/schema.sql`

5. **Enable Supabase Storage**:
   - Go to Storage in your Supabase dashboard
   - Create a bucket called `uploads`
   - Enable public access

6. **Set up authentication**:
   - Go to Authentication → Providers in Supabase
   - Enable Email provider (or Google OAuth if preferred)

7. **Start the development server**:
   ```bash
   npm run dev
   ```

8. **Open http://localhost:3000** and start uploading!

## Project Structure

```
moore-universe-bible/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── extract/    # Document processing endpoint
│   │   │   └── save/       # Database save endpoint
│   │   ├── globals.css     # Tailwind + custom styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main upload wizard page
│   ├── components/
│   │   ├── WizardGuide.tsx       # The friendly wizard character
│   │   ├── FileUpload.tsx        # Drag-and-drop file upload
│   │   ├── ProgressSteps.tsx     # Wizard step indicator
│   │   ├── WorkReviewForm.tsx    # Work metadata review
│   │   ├── CharacterReviewForm.tsx
│   │   ├── LocationReviewForm.tsx
│   │   └── EventReviewForm.tsx
│   ├── lib/
│   │   ├── gemini.ts       # Gemini AI extraction logic
│   │   └── supabase/       # Supabase client utilities
│   └── types/
│       └── database.ts     # TypeScript type definitions
├── supabase/
│   └── schema.sql          # Database schema
└── package.json
```

## Usage

1. **Upload a Document**: Drag and drop or click to select a file
2. **Wait for Analysis**: Gemini AI reads and extracts information
3. **Review Work Details**: Confirm title, genre, POV, themes, etc.
4. **Review Characters**: Edit character profiles (D&D sheet style)
5. **Review Locations**: Edit location details (DM guide style)
6. **Review Events**: Edit timeline events
7. **Save**: Everything is stored in your Supabase database

## User Roles

- **Admin** (you): Full access to everything
- **Editor/Co-author**: View + comment on assigned works only
- **Sensitivity Reader**: View + comment on assigned works only
- **Agent**: View assigned works only

## License

Private - Mariah Tyler Moore's personal project

---

Built with 🧙‍♂️ magic and ✨ AI
