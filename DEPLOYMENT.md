# Deployment Guide

This guide covers deploying the Image Recognition App to various platforms.

## Prerequisites

- ✅ Project builds successfully (`npm run build`)
- ✅ All tests pass (`npm run lint`)
- ✅ API keys configured in environment variables
- ✅ Git repository initialized

## Web Deployment

### Option 1: Vercel (Recommended)

Vercel is the easiest option for Next.js applications.

#### Steps:

1. **Push to GitHub/GitLab/Bitbucket**:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**:

   - Visit [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your Git repository
   - Configure environment variables:
     - `GEMINI_API_KEY`
     - `ELEVENLABS_API_KEY`
     - `FAL_KEY`
   - Click "Deploy"

3. **Done!** Your app will be live at `your-app.vercel.app`

#### Custom Domain:

- Go to Project Settings → Domains
- Add your custom domain
- Follow DNS configuration instructions

### Option 2: Netlify

1. **Install Netlify CLI**:

   ```bash
   npm install -g netlify-cli
   ```

2. **Build and deploy**:

   ```bash
   npm run build
   netlify deploy --prod
   ```

3. **Configure environment variables**:
   - Go to Site Settings → Environment Variables
   - Add your API keys

### Option 3: Self-Hosted (Node.js)

#### Requirements:

- Node.js 18+ server
- PM2 or similar process manager
- Nginx (optional, for reverse proxy)

#### Steps:

1. **Build the application**:

   ```bash
   npm run build
   ```

2. **Install PM2**:

   ```bash
   npm install -g pm2
   ```

3. **Create ecosystem file** (`ecosystem.config.js`):

   ```javascript
   module.exports = {
     apps: [
       {
         name: "image-recognition-app",
         script: "npm",
         args: "start",
         env: {
           NODE_ENV: "production",
           PORT: 3000,
         },
       },
     ],
   };
   ```

4. **Start with PM2**:

   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

5. **Configure Nginx** (optional):

   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;

     location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

### Option 4: Docker

1. **Create Dockerfile**:

   ```dockerfile
   FROM node:18-alpine AS base

   # Install dependencies only when needed
   FROM base AS deps
   RUN apk add --no-cache libc6-compat
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci

   # Rebuild the source code only when needed
   FROM base AS builder
   WORKDIR /app
   COPY --from=deps /app/node_modules ./node_modules
   COPY . .
   RUN npm run build

   # Production image
   FROM base AS runner
   WORKDIR /app
   ENV NODE_ENV production
   RUN addgroup --system --gid 1001 nodejs
   RUN adduser --system --uid 1001 nextjs
   COPY --from=builder /app/public ./public
   COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
   COPY --from=builder /app/node_modules ./node_modules
   COPY --from=builder /app/package.json ./package.json
   USER nextjs
   EXPOSE 3000
   ENV PORT 3000
   CMD ["npm", "start"]
   ```

2. **Create .dockerignore**:

   ```
   node_modules
   .next
   .git
   .env.local
   ```

3. **Build and run**:
   ```bash
   docker build -t image-recognition-app .
   docker run -p 3000:3000 \
     -e GEMINI_API_KEY=your_key \
     -e ELEVENLABS_API_KEY=your_key \
     -e FAL_KEY=your_key \
     image-recognition-app
   ```

## Mobile Deployment

### iOS App Store

#### Prerequisites:

- macOS with Xcode
- Apple Developer Account ($99/year)
- Provisioning profiles and certificates

#### Steps:

1. **Add iOS platform**:

   ```bash
   npm run cap:add:ios
   ```

2. **Build web assets**:

   ```bash
   npm run build
   npm run cap:sync
   ```

3. **Open in Xcode**:

   ```bash
   npm run cap:open:ios
   ```

4. **Configure signing**:

   - Select your project in Xcode
   - Go to Signing & Capabilities
   - Select your team
   - Configure bundle identifier

5. **Configure Info.plist**:
   Add camera and microphone permissions:

   ```xml
   <key>NSCameraUsageDescription</key>
   <string>We need camera access to capture images for analysis</string>
   <key>NSMicrophoneUsageDescription</key>
   <string>We need microphone access for voice commands</string>
   <key>NSPhotoLibraryUsageDescription</key>
   <string>We need photo library access to select images</string>
   ```

6. **Build and archive**:
   - Product → Archive
   - Upload to App Store Connect
   - Submit for review

### Android Play Store

#### Prerequisites:

- Android Studio
- Google Play Developer Account ($25 one-time)
- Signing keystore

#### Steps:

1. **Add Android platform**:

   ```bash
   npm run cap:add:android
   ```

2. **Build web assets**:

   ```bash
   npm run build
   npm run cap:sync
   ```

3. **Open in Android Studio**:

   ```bash
   npm run cap:open:android
   ```

4. **Configure permissions** (`android/app/src/main/AndroidManifest.xml`):

   ```xml
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-permission android:name="android.permission.RECORD_AUDIO" />
   <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
   ```

5. **Generate signing key**:

   ```bash
   keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

6. **Configure signing** (`android/app/build.gradle`):

   ```gradle
   android {
     signingConfigs {
       release {
         storeFile file('my-release-key.keystore')
         storePassword 'your-password'
         keyAlias 'my-key-alias'
         keyPassword 'your-password'
       }
     }
     buildTypes {
       release {
         signingConfig signingConfigs.release
       }
     }
   }
   ```

7. **Build release APK/AAB**:

   - Build → Generate Signed Bundle/APK
   - Select Android App Bundle
   - Choose signing key
   - Build release

8. **Upload to Play Console**:
   - Create app in Play Console
   - Upload AAB file
   - Complete store listing
   - Submit for review

## Environment Variables

### Production Environment Variables

Never commit these! Set them in your deployment platform:

```env
# Required
GEMINI_API_KEY=your_production_gemini_key
ELEVENLABS_API_KEY=your_production_elevenlabs_key
FAL_KEY=your_production_fal_key

# Optional
NODE_ENV=production
PORT=3000
```

### Vercel:

Project Settings → Environment Variables

### Netlify:

Site Settings → Environment Variables → Add Variable

### Docker:

Pass via `-e` flags or use `--env-file`

### PM2:

Add to `ecosystem.config.js` under `env`

## Pre-Deployment Checklist

- [ ] All API keys are production keys (not test keys)
- [ ] Environment variables are set correctly
- [ ] Build completes successfully (`npm run build`)
- [ ] No linting errors (`npm run lint`)
- [ ] Test on production build locally (`npm start`)
- [ ] Test all features: image upload, voice input, video generation
- [ ] Check mobile responsiveness
- [ ] Verify HTTPS is enabled (required for camera/mic)
- [ ] Test on different browsers
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure analytics (optional)
- [ ] Add rate limiting (recommended)
- [ ] Set up backup/monitoring

## Post-Deployment

### Monitoring

1. **Error Tracking**:

   - Set up Sentry or similar
   - Monitor API errors
   - Track user issues

2. **Performance**:

   - Use Vercel Analytics
   - Monitor Core Web Vitals
   - Track API response times

3. **Usage**:
   - Set up Google Analytics
   - Track feature usage
   - Monitor API costs

### Scaling Considerations

1. **API Rate Limits**:

   - Implement rate limiting
   - Cache responses where possible
   - Consider API usage quotas

2. **Video Storage**:

   - fal.ai videos are temporary
   - Consider saving to CDN/S3 for persistence
   - Implement cleanup policies

3. **Database** (optional):
   - Add database for user sessions
   - Store analysis history
   - Cache frequent queries

## Troubleshooting

### Build Fails

- Check Node.js version (18+)
- Clear cache: `rm -rf .next node_modules && npm install`
- Check for TypeScript errors

### Environment Variables Not Working

- Verify variable names match exactly
- Restart deployment after adding variables
- Check variable access permissions

### API Errors in Production

- Verify API keys are correct
- Check API rate limits
- Review server logs

### Mobile Build Issues

- Clean build: `npm run cap:sync`
- Check Capacitor version compatibility
- Verify native permissions are configured

## Security Best Practices

1. **API Keys**:

   - Never commit to repository
   - Use different keys for dev/prod
   - Rotate keys periodically

2. **HTTPS**:

   - Always use HTTPS in production
   - Required for camera/microphone access
   - Configure SSL certificates properly

3. **Rate Limiting**:

   - Implement on API routes
   - Prevent abuse
   - Monitor suspicious activity

4. **Dependencies**:
   - Keep dependencies updated
   - Run `npm audit` regularly
   - Use Dependabot or similar

## Cost Estimation

### Monthly Costs (estimated):

**Hosting**:

- Vercel: Free tier available, $20+/month for pro
- Netlify: Free tier available, $19+/month for pro
- Self-hosted: $5-50+/month depending on provider

**APIs** (pay-per-use):

- Google Gemini: $0.00025 per image analysis
- ElevenLabs: ~$0.30 per 1000 characters (TTS)
- fal.ai: ~$0.05-0.10 per video generation

**Mobile**:

- Apple Developer: $99/year
- Google Play: $25 one-time

**Example**: 1000 users/month, 10 requests each:

- Gemini: $2.50
- ElevenLabs: ~$15
- fal.ai: ~$500 (if all use video)
- Hosting: $0-20

## Support

- Documentation: See README.md
- Issues: Check GitHub issues
- Community: Join discussions

---

**Ready to deploy?** Start with Vercel for quickest results!
