# MongoDB Setup Guide

## Option 1: Local MongoDB Installation

### Windows

1. **Download MongoDB Community Server**
   - Visit: https://www.mongodb.com/try/download/community
   - Download the Windows installer
   - Run the installer and follow the setup wizard

2. **Start MongoDB Service**
   - MongoDB usually installs as a Windows service
   - Check if it's running:
     ```powershell
     Get-Service MongoDB
     ```
   - If not running, start it:
     ```powershell
     Start-Service MongoDB
     ```

3. **Or Start MongoDB Manually**
   ```powershell
   # Navigate to MongoDB bin directory (usually)
   cd "C:\Program Files\MongoDB\Server\7.0\bin"
   mongod
   ```

4. **Verify Connection**
   - MongoDB should be running on `mongodb://localhost:27017`
   - Your `.env` file should have:
     ```env
     MONGODB_URI=mongodb://localhost:27017/meeting_room_booking
     ```

## Option 2: MongoDB Atlas (Cloud - Recommended)

1. **Create Free Account**
   - Visit: https://www.mongodb.com/cloud/atlas/register
   - Sign up for a free account (M0 cluster)

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose "M0 FREE" tier
   - Select a cloud provider and region
   - Click "Create"

3. **Set Up Database Access**
   - Go to "Database Access" → "Add New Database User"
   - Create username and password
   - Set privileges to "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Set Up Network Access**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP address
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `meeting_room_booking`

6. **Update .env File**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/meeting_room_booking?retryWrites=true&w=majority
   ```

## Option 3: MongoDB via Docker

If you have Docker installed:

```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

Then use:
```env
MONGODB_URI=mongodb://localhost:27017/meeting_room_booking
```

## Verify Setup

After setting up MongoDB, run:

```powershell
npm run seed
```

You should see:
```
MongoDB Connected: localhost:27017
Cleared existing rooms
Seeded meeting rooms successfully
Total rooms: 4
- Conference Room – Alpha (Capacity: 10)
- Conference Room – Beta (Capacity: 8)
- Meeting Room – Gamma (Capacity: 6)
- Meeting Room – Delta (Capacity: 4)
```

## Troubleshooting

### Connection Refused Error
- **Local MongoDB**: Make sure MongoDB service is running
- **MongoDB Atlas**: Check your IP is whitelisted and connection string is correct
- **Firewall**: Ensure port 27017 is not blocked

### Authentication Error
- Verify username and password in connection string
- Check database user has proper permissions

### Network Timeout
- Check internet connection (for Atlas)
- Verify network access settings in Atlas dashboard

