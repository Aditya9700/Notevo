# Notevo Deployment Guide

This guide covers deploying Notevo to production on Vercel and other platforms.

## Pre-Deployment Checklist

- [x] All console.log statements removed
- [x] Environment variables configured in `.env.local`
- [x] `.env.local` is in `.gitignore`
- [x] Production build verified working
- [x] TypeScript compilation passes
- [x] Dependencies updated to secure versions
- [x] No secrets exposed in code

## Environment Variables

### Required Variables

Create a `.env.local` file in the root directory with the following variables:

```bash
# Supabase Configuration (PUBLIC - safe for frontend)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase Configuration (PRIVATE - server-only)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Socket.IO Configuration
NEXT_PUBLIC_SOCKET_URL=https://your-socket-server.com
SOCKET_SECRET=your-secure-secret-here

# Application URL
NEXT_PUBLIC_APP_URL=https://your-app-domain.com
```

**Never commit `.env.local` to GitHub!** It's automatically gitignored.

## Vercel Deployment

### 1. Connect Repository

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com)
3. Click "New Project"
4. Select your GitHub repository
5. Vercel will auto-detect Next.js

### 2. Configure Environment Variables

In Vercel Project Settings → Environment Variables, add:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SOCKET_URL`
- `SOCKET_SECRET`
- `NEXT_PUBLIC_APP_URL` (set to your Vercel domain)

### 3. Deploy

Click "Deploy" - Vercel will automatically:

- Install dependencies
- Run `npm run build`
- Deploy the optimized production build

## Local Production Testing

Test the production build locally before deploying:

```bash
# Build the application
npm run build

# Start production server
npm start
```

The app should be accessible at `http://localhost:3000`

## Socket.IO Server Deployment

The Socket.IO server is separate from the Next.js app. You'll need to:

1. **Deploy Socket.IO Server** to a separate service:
   - Option 1: Deploy to Render, Railway, or Fly.io
   - Option 2: Keep a dedicated server instance running
   - Option 3: Use a managed WebSocket service

2. **Update `NEXT_PUBLIC_SOCKET_URL`** to point to your deployed Socket.IO server

Example for Render:

```
NEXT_PUBLIC_SOCKET_URL=https://your-socket-server.onrender.com
```

## Production Optimization

### Image Optimization

- Next.js automatically optimizes images
- Place static assets in `/public`

### Database Queries

- Supabase queries are optimized via API routes
- Server-side queries use the service role key securely

### Caching

- Next.js caches static pages and API responses
- Configure cache headers in `next.config.js` if needed

## Monitoring & Maintenance

### Check Logs

- Vercel: Dashboard → Deployments → Logs
- Socket.IO: Check your hosting provider's logs

### Performance Monitoring

- Vercel provides analytics at no extra cost
- Monitor Web Vitals in your dashboard

### Update Dependencies

Periodically run:

```bash
npm update
npm audit fix
```

## Troubleshooting

### Build Fails

1. Check logs in Vercel dashboard
2. Ensure all environment variables are set
3. Run `npm run build` locally to reproduce

### Socket.IO Connection Issues

1. Verify `NEXT_PUBLIC_SOCKET_URL` is correct
2. Ensure Socket.IO server is running
3. Check CORS settings if on different domain

### Authentication Issues

1. Verify Supabase credentials are correct
2. Check Supabase auth settings allow your domain
3. Ensure cookies are enabled in browser

## Security Best Practices

✅ **What we've done:**

- All sensitive keys in `.env.local` (not in code)
- `.env.local` gitignored
- Service role key only used server-side
- Anonymous key safely exposed to frontend
- Console logs removed from production code

✅ **Production ready:**

- HTTPS enforced (Vercel default)
- Secure authentication flow
- RLS enabled on Supabase
- No credentials in repository

## Rollback

If something goes wrong:

1. Go to Vercel Dashboard
2. Find the previous successful deployment
3. Click the three dots → Promote to Production

## Need Help?

- [Vercel Docs](https://vercel.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Socket.IO Docs](https://socket.io/docs/)
