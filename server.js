const TwitterFetcher = require('./twitter-handler/twitter-fetcher');
const AblyPublisher = require('./ably-handler/ably-publisher');
require('dotenv').config();

class TwitterAblyStreamer {
    constructor() {
        this.twitterFetcher = new TwitterFetcher();
        this.ablyPublisher = new AblyPublisher();
        this.updateFrequency = parseInt(process.env.UPDATE_FREQUENCY) || 60; // seconds
        this.isRunning = false;
        this.cycleCount = 0;
        this.totalTweetsPublished = 0;
    }

    async start() {
        console.log('🚀 Starting Twitter → Ably Real-time Streaming System');
        console.log(`⏰ Update frequency: ${this.updateFrequency} seconds`);
        console.log(`🔍 Search query: ${this.twitterFetcher.searchQuery}`);
        console.log(`📡 Ably channel: ${this.ablyPublisher.channelName}`);
        
        this.isRunning = true;
        
        // Initial fetch and publish
        await this.fetchAndPublish();
        
        // Set up interval for continuous streaming
        this.interval = setInterval(async () => {
            if (this.isRunning) {
                await this.fetchAndPublish();
            }
        }, this.updateFrequency * 1000);
    }

    async fetchAndPublish() {
        this.cycleCount++;
        console.log(`\n🔄 Cycle ${this.cycleCount} - Fetching new tweets...`);
        
        try {
            // Check if Twitter API is healthy
            const isHealthy = await this.twitterFetcher.checkAPIHealth();
            if (!isHealthy) {
                console.log('⚠️ Twitter API health check failed, skipping this cycle');
                await this.ablyPublisher.publishStatusMessage('Twitter API temporarily unavailable', 'warning');
                return;
            }

            // Fetch tweets from Twitter
            const tweets = await this.twitterFetcher.fetchRecentTweets();
            
            if (tweets.length > 0) {
                // Publish tweets to Ably
                const publishedCount = await this.ablyPublisher.publishMultipleTweets(tweets);
                this.totalTweetsPublished += publishedCount;
                
                console.log(`📊 Total tweets published: ${this.totalTweetsPublished}`);
            } else {
                console.log('ℹ️ No new tweets found in this cycle');
            }
            
        } catch (error) {
            console.error('❌ Error in fetch and publish cycle:', error.message);
            await this.ablyPublisher.publishStatusMessage(`Error: ${error.message}`, 'error');
        }
    }

    async stop() {
        console.log('\n🛑 Stopping Twitter → Ably Streamer');
        this.isRunning = false;
        
        if (this.interval) {
            clearInterval(this.interval);
        }
        
        // Publish final status
        await this.ablyPublisher.publishStatusMessage(`Streamer stopped. Total tweets published: ${this.totalTweetsPublished}`, 'info');
        
        await this.ablyPublisher.close();
        console.log('✅ Streamer stopped successfully');
        console.log(`📊 Final stats: ${this.cycleCount} cycles, ${this.totalTweetsPublished} tweets published`);
    }

    getStats() {
        return {
            cycles: this.cycleCount,
            totalTweetsPublished: this.totalTweetsPublished,
            isRunning: this.isRunning,
            updateFrequency: this.updateFrequency
        };
    }
}

// Main execution
async function main() {
    const streamer = new TwitterAblyStreamer();
    
    // Handle graceful shutdown
    process.on('SIGINT', async () => {
        console.log('\n🔄 Shutting down gracefully...');
        await streamer.stop();
        process.exit(0);
    });

    // Handle process termination
    process.on('SIGTERM', async () => {
        console.log('\n🔄 Process terminated, shutting down...');
        await streamer.stop();
        process.exit(0);
    });

    try {
        await streamer.start();
    } catch (error) {
        console.error('❌ Failed to start streamer:', error.message);
        process.exit(1);
    }
}

// Run if this file is executed directly
if (require.main === module) {
    main();
}

module.exports = TwitterAblyStreamer;
