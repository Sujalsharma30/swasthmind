# SwasthMind Vercel Deployment Guide

This guide will help you deploy your SwasthMind application (both frontend and backend) to Vercel.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **MongoDB Database**: Have a MongoDB connection string ready (Atlas recommended)
3. **Git Repository**: Your code should be in a Git repository (GitHub, GitLab, etc.)

## Project Structure

The project has been configured for Vercel deployment with:
- **Frontend**: Vite + React + TypeScript (root directory)
- **Backend**: Serverless functions in `/api` directory
- **Database**: MongoDB with Mongoose ODM

## Deployment Steps

### 1. Connect Repository to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your Git repository
4. Vercel will auto-detect the framework (Vite)

### 2. Configure Environment Variables

In the Vercel dashboard, go to your project settings and add these environment variables:

#### Required Environment Variables

```bash
# Database Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/swasthminds?retryWrites=true&w=majority

# JWT Secret (generate a strong, unique secret)
JWT_SECRET=your_very_strong_production_secret_here_make_it_long_and_random

# Node Environment
NODE_ENV=production
```

#### Optional Environment Variables

```bash
# If you want to specify a custom API base URL
VITE_API_BASE=

# Client origin (will be auto-set by Vercel)
CLIENT_ORIGIN=https://your-app-name.vercel.app
```

### 3. Deploy

1. After setting environment variables, trigger a deployment:
   - Push changes to your connected Git branch, OR
   - Click "Redeploy" in the Vercel dashboard

2. Vercel will:
   - Install dependencies
   - Build the frontend (`npm run build`)
   - Deploy serverless functions from `/api` directory
   - Serve the static frontend

### 4. Verify Deployment

After deployment completes:

1. **Check API**: Visit `https://your-app-name.vercel.app/api` to verify the API is running
2. **Test Authentication**: Try the auth endpoints:
   - `POST /api/auth/signup`
   - `POST /api/auth/login`
   - `GET /api/auth/me`
   - `POST /api/auth/guest`
   - `POST /api/auth/logout`

## API Endpoints

Your deployed API will have these endpoints:

- `GET /api` - API status and available endpoints
- `POST /api/auth/signup` - Create user account
- `POST /api/auth/login` - User login
- `POST /api/auth/guest` - Create guest session
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/upgrade` - Upgrade guest to full account
- `POST /api/auth/logout` - Logout user

## Database Setup

### MongoDB Atlas (Recommended)

1. Create account at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a new cluster (free tier available)
3. Create a database user
4. Whitelist your IP addresses (or use 0.0.0.0/0 for all)
5. Get your connection string and add it to `MONGO_URI`

### Connection String Format
```
mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority
```

## Environment Variables Security

### JWT Secret
Generate a strong JWT secret. You can use:
```bash
# In terminal/command line
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### MongoDB Security
- Use strong passwords
- Enable IP whitelisting
- Use MongoDB Atlas for better security
- Enable authentication on your database

## Troubleshooting

### Common Issues

1. **API not working**: Check environment variables are set correctly
2. **Database connection fails**: Verify `MONGO_URI` and IP whitelist
3. **CORS errors**: Check if your frontend is making requests to the right domain
4. **Build fails**: Check if all dependencies are listed in `package.json`

### Checking Logs

1. Go to Vercel dashboard
2. Click on your project
3. Go to "Functions" tab to see serverless function logs
4. Check "Deployments" for build logs

### Local Development vs Production

- **Local**: API runs on `http://localhost:5000`
- **Production**: API uses relative paths (`/api/...`)

The configuration automatically handles this switch.

## Custom Domain (Optional)

1. In Vercel dashboard, go to project settings
2. Click "Domains"
3. Add your custom domain
4. Update `CLIENT_ORIGIN` environment variable if needed

## Performance Considerations

- **Serverless Functions**: Cold starts may cause initial delays
- **Database**: Use connection pooling (already configured)
- **Static Assets**: Automatically cached by Vercel CDN
- **API Routes**: Cached appropriately with proper headers

## Security Best Practices

1. **Environment Variables**: Never commit secrets to Git
2. **JWT Secrets**: Use long, random strings
3. **Database**: Use strong credentials and IP restrictions
4. **CORS**: Configure appropriately for your domain
5. **HTTPS**: Enforced automatically by Vercel

## Monitoring

- Use Vercel Analytics for frontend monitoring
- Monitor API function invocations in Vercel dashboard
- Set up MongoDB monitoring in Atlas dashboard

## Support

If you encounter issues:
1. Check Vercel function logs
2. Verify all environment variables are set
3. Test API endpoints individually
4. Check MongoDB connection and permissions

---

## Quick Deploy Checklist

- [ ] Repository connected to Vercel
- [ ] `MONGO_URI` environment variable set
- [ ] `JWT_SECRET` environment variable set  
- [ ] `NODE_ENV=production` set
- [ ] Deployment successful
- [ ] API endpoints responding
- [ ] Frontend can authenticate users
- [ ] Database operations working

Your SwasthMind application should now be fully deployed and operational on Vercel!
