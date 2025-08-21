const Ably = require('ably');
require('dotenv').config();

class AblyPublisher {
    constructor() {
        this.apiKey = process.env.ABLY_API_KEY;
        this.channelName = process.env.ABLY_CHANNEL || 'tweets';
        
        if (!this.apiKey) {
            throw new Error('ABLY_API_KEY not found in environment variables');
        }

        this.ably = new Ably.Realtime.Promise(this.apiKey);
        this.channel = this.ably.channels.get(this.channelName);
        
        console.log(`✅ Connected to Ably channel: ${this.channelName}`);
    }

    async publishTweet(tweet) {
        try {
            const message = {
                id: tweet.id,
                text: tweet.text,
                created_at: tweet.created_at,
                author_id: tweet.author_id,
                public_metrics: tweet.public_metrics || {},
                lang: tweet.lang || 'en',
                timestamp: new Date().toISOString()
            };

            await this.channel.publish('new-tweet', message);
            console.log(`📤 Published tweet ${tweet.id} to Ably channel`);
            return true;
        } catch (error) {
            console.error('❌ Error publishing to Ably:', error.message);
            return false;
        }
    }

    async publishMultipleTweets(tweets) {
        if (!tweets || tweets.length === 0) {
            console.log('ℹ️ No tweets to publish');
            return 0;
        }

        let successCount = 0;
        for (const tweet of tweets) {
            if (await this.publishTweet(tweet)) {
                successCount++;
            }
            // Small delay between publishes to avoid overwhelming the channel
            await new Promise(resolve => setTimeout(resolve, 200));
        }

        console.log(`📤 Successfully published ${successCount}/${tweets.length} tweets to Ably`);
        return successCount;
    }

    async publishStatusMessage(message, type = 'info') {
        try {
            const statusMessage = {
                id: `status-${Date.now()}`,
                text: message,
                created_at: new Date().toISOString(),
                author_id: 'system',
                public_metrics: {},
                type: type,
                timestamp: new Date().toISOString()
            };

            await this.channel.publish('status-update', statusMessage);
            console.log(`📤 Published status message: ${message}`);
            return true;
        } catch (error) {
            console.error('❌ Error publishing status message:', error.message);
            return false;
        }
    }

    async close() {
        try {
            await this.ably.close();
            console.log('🔌 Ably connection closed');
        } catch (error) {
            console.error('❌ Error closing Ably connection:', error.message);
        }
    }
}

module.exports = AblyPublisher;
