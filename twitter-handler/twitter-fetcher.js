const axios = require('axios');
require('dotenv').config();

class TwitterFetcher {
    constructor() {
        this.bearerToken = process.env.TWITTER_BEARER_TOKEN;
        this.searchQuery = process.env.TWITTER_SEARCH_QUERY || 'technology';
        this.baseUrl = 'https://api.twitter.com/2';
        
        if (!this.bearerToken) {
            throw new Error('TWITTER_BEARER_TOKEN not found in environment variables');
        }
    }

    async fetchRecentTweets() {
        try {
            const params = {
                query: this.searchQuery,
                max_results: 10,
                'tweet.fields': 'created_at,author_id,public_metrics,lang',
                'user.fields': 'username,name,profile_image_url'
            };

            const response = await axios.get(`${this.baseUrl}/tweets/search/recent`, {
                headers: {
                    'Authorization': `Bearer ${this.bearerToken}`,
                    'Content-Type': 'application/json'
                },
                params: params,
                timeout: 10000 // 10 second timeout
            });

            if (response.status === 200 && response.data.data) {
                console.log(`✅ Fetched ${response.data.data.length} tweets for query: "${this.searchQuery}"`);
                return response.data.data;
            } else {
                console.log('ℹ️ No tweets found for the current query');
                return [];
            }
        } catch (error) {
            if (error.response?.status === 429) {
                console.error('⚠️ Rate limit exceeded - Twitter API quota reached');
                return [];
            } else if (error.response?.status === 401) {
                console.error('❌ Twitter API unauthorized - Check your bearer token');
                throw error;
            } else if (error.response?.status === 403) {
                console.error('❌ Twitter API forbidden - Check your account permissions');
                return [];
            } else if (error.response?.status >= 500) {
                console.error('⚠️ Twitter server error - API temporarily unavailable');
                return [];
            } else if (error.code === 'ECONNABORTED') {
                console.error('⚠️ Request timeout - Twitter API response too slow');
                return [];
            } else {
                console.error('❌ Error fetching tweets:', error.message);
                return [];
            }
        }
    }

    async checkAPIHealth() {
        try {
            const response = await axios.get(`${this.baseUrl}/tweets/search/recent`, {
                headers: {
                    'Authorization': `Bearer ${this.bearerToken}`
                },
                params: {
                    query: 'test',
                    max_results: 1
                },
                timeout: 5000
            });
            
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }
}

module.exports = TwitterFetcher;
