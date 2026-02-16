# MongoDB Atlas Setup Guide

## Step 1: Create MongoDB Atlas Account

1. **Go to**: https://www.mongodb.com/cloud/atlas/register
2. **Sign up** with:
   - Email
   - Google account
   - GitHub account

## Step 2: Create a Free Cluster

1. After login, click **"Build a Database"** or **"Create"**
2. Choose **"M0 FREE"** tier
3. Select a cloud provider & region (choose closest to you):
   - **AWS** / **Google Cloud** / **Azure**
   - Region: Choose one near India (e.g., Mumbai, Singapore)
4. Name your cluster: `ChicAI` (or keep default)
5. Click **"Create Cluster"**

## Step 3: Create Database User

1. Click **"Database Access"** in the left sidebar
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Set username: `chicai_user`
5. Set password: **Generate a secure password** (or create your own)
   - **IMPORTANT**: Copy and save this password!
6. User Privileges: Select **"Read and write to any database"**
7. Click **"Add User"**

## Step 4: Whitelist IP Address

1. Click **"Network Access"** in the left sidebar
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for development)
   - IP: `0.0.0.0/0`
   - **Note**: This allows all IPs. For production, restrict to specific IPs.
4. Click **"Confirm"**

## Step 5: Get Connection String

1. Click **"Database"** in the left sidebar
2. Click **"Connect"** button on your cluster
3. Choose **"Connect your application"**
4. Select:
   - Driver: **Node.js**
   - Version: **5.5 or later**
5. **Copy the connection string**. It looks like:
   ```
   mongodb+srv://chicai_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **Replace `<password>`** with your actual password
7. **Add database name** after `.net/`: 
   ```
   mongodb+srv://chicai_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/chicai?retryWrites=true&w=majority
   ```

## Step 6: Update .env File

Once you have your connection string, I'll update the `.env` file for you.

**Your connection string should look like**:
```
mongodb+srv://chicai_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/chicai?retryWrites=true&w=majority
```

---

## Quick Reference

- **Dashboard**: https://cloud.mongodb.com/
- **Free Tier Limits**: 512 MB storage (plenty for this project)
- **Default Database Name**: `chicai`
- **Cluster Name**: Usually `Cluster0`

---

## Next Step

**Please provide your MongoDB Atlas connection string** (with password filled in), and I'll update the configuration and seed the database!
