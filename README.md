# 🟩 Twitter → Ably Real-time Streaming System

A clean, production-ready Node.js system that fetches tweets from Twitter API v2 and publishes them to Ably channels for real-time distribution.

## 🏗️ Architecture

```
Twitter API v2 → Fetch Tweets → Process → Ably Channel → Real-time Distribution
```

## 📁 Project Structure

```
twitter/
├── twitter-handler/     # Twitter API integration
│   └── twitter-fetcher.js
├── ably-handler/        # Ably publishing
│   └── ably-publisher.js
├── server.js            # Main orchestrator
├── package.json
├── .env                 # Environment variables
└── README.md
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env` file in the project root:
```env
# Twitter API Configuration
TWITTER_BEARER_TOKEN=your_twitter_bearer_token_here

# Ably Configuration
ABLY_API_KEY=your_ably_api_key_here

# Twitter Search Configuration
TWITTER_SEARCH_QUERY=technology
UPDATE_FREQUENCY=60

# Ably Channel Configuration
ABLY_CHANNEL=tweets
```

### 3. Start Streaming
```bash
npm start
```

## 🔧 How It Works

### Twitter Handler (`twitter-handler/twitter-fetcher.js`)
- **Fetches tweets** from Twitter API v2 search endpoint
- **Handles errors gracefully** (rate limits, server errors, timeouts)
- **Configurable search queries** via environment variables
- **Health checks** to ensure API availability

### Ably Handler (`ably-handler/ably-publisher.js`)
- **Publishes tweets** to Ably channels in real-time
- **Handles connection management** and error recovery
- **Supports multiple message types** (tweets, status updates)
- **Rate limiting** to prevent channel flooding

### Main Server (`server.js`)
- **Orchestrates** the entire streaming process
- **Continuous operation** with configurable intervals
- **Graceful shutdown** handling
- **Statistics tracking** (cycles, tweets published)

## 📤 Message Format

### Tweet Messages (`new-tweet` event)
```json
{
  "id": "tweet_id",
  "text": "tweet content",
  "created_at": "2025-01-01T00:00:00.000Z",
  "author_id": "user_id",
  "public_metrics": {
    "retweet_count": 0,
    "like_count": 0,
    "reply_count": 0
  },
  "lang": "en",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

### Status Messages (`status-update` event)
```json
{
  "id": "status_timestamp",
  "text": "status message",
  "created_at": "2025-01-01T00:00:00.000Z",
  "author_id": "system",
  "public_metrics": {},
  "type": "info|warning|error",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## ⚙️ Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `TWITTER_BEARER_TOKEN` | Twitter API v2 Bearer Token | Required |
| `ABLY_API_KEY` | Ably API Key | Required |
| `TWITTER_SEARCH_QUERY` | Search query for tweets | `technology` |
| `UPDATE_FREQUENCY` | Seconds between API calls | `60` |
| `ABLY_CHANNEL` | Ably channel name | `tweets` |

## 🛠️ Error Handling

- **Rate Limiting**: Gracefully handles Twitter API quotas
- **Server Errors**: Continues operation during temporary outages
- **Network Issues**: Timeout handling and retry logic
- **Authentication**: Clear error messages for invalid credentials

## 📊 Monitoring

The system provides real-time statistics:
- **Cycle count**: Number of API fetch cycles
- **Tweets published**: Total tweets sent to Ably
- **System status**: Running state and health

## 🔒 Security

- **Environment variables** for sensitive data
- **No hardcoded credentials** in source code
- **Secure API communication** with proper headers
- **Rate limiting** to prevent abuse

## 📄 License

MIT License - See LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues related to:
- **Twitter API**: Check [Twitter Developer Portal](https://developer.twitter.com/)
- **Ably**: Check [Ably Documentation](https://ably.com/docs)
- **This Project**: Open an issue in the repository
