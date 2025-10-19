# Quick Start Guide - c4me (See For Me)

Get c4me, your AI visual assistant, running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] API keys obtained (see below)

## Get API Keys (5 minutes)

### 1. Google Gemini

1. Go to https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key

### 2. ElevenLabs

1. Go to https://elevenlabs.io/
2. Sign up/login
3. Go to Profile → API Keys
4. Copy your key

### 3. fal.ai

1. Go to https://fal.ai/
2. Sign up/login
3. Navigate to dashboard
4. Generate API key and copy

## Installation (2 minutes)

```bash
# Navigate to project
cd image-recognition-app

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
```

## Configuration (1 minute)

Edit `.env.local` and paste your API keys:

```env
GEMINI_API_KEY=paste_your_gemini_key_here
ELEVENLABS_API_KEY=paste_your_elevenlabs_key_here
FAL_KEY=paste_your_fal_key_here
```

## Run (30 seconds)

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Test It (2 minutes)

1. **Click "Choose Image"** and select a photo
2. **Wait** for analysis (2-5 seconds)
3. **Try these commands**:
   - "Describe it"
   - "Where is the [object]?"
   - "Show me the [object]"

## Common Issues

### Port Already in Use

```bash
npm run dev -- -p 3001
```

### Camera Not Working

- Use file upload instead (web)
- Grant camera permissions (mobile)

### Voice Not Working

- Grant microphone permissions
- Try Chrome/Edge browser
- Use text input fallback

### API Errors

- Verify API keys in `.env.local`
- Check no extra spaces in keys
- Restart dev server: `Ctrl+C` then `npm run dev`

## Next Steps

✅ **It works!** Now read:

- [README.md](./README.md) - Full documentation
- [SETUP.md](./SETUP.md) - Detailed setup
- [ARCHITECTURE.md](./ARCHITECTURE.md) - How it works

✅ **Mobile?** See:

```bash
# iOS
npm run cap:add:ios
npm run build
npm run cap:sync
npm run cap:open:ios

# Android
npm run cap:add:android
npm run build
npm run cap:sync
npm run cap:open:android
```

## Support

- **Stuck?** Check [SETUP.md](./SETUP.md) troubleshooting
- **Questions?** Read [README.md](./README.md)
- **Contributing?** See [CONTRIBUTING.md](./CONTRIBUTING.md)

---

**Time to first run: ~10 minutes**  
**Difficulty: Easy** ⭐⭐☆☆☆
