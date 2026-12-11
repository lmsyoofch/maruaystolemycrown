# Maruay Stole My Crown! Ten-level chase

Update both public/ and api/ in the same Vercel deployment. Keep the existing Redis connection. Each cleared level and the final result update one row per qualifying run. Earlier results retain their original target counts. The crown drops only on Level 10.

# Shared Top 20 update
This is the complete game. Extract the ZIP and upload public/, api/ and vercel.json together at the repository root. In Vercel use the repository root as the project root.
Create an Upstash Redis database and add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from its REST credentials to the Vercel project's Production environment variables. Use the writable token. Keep credentials out of GitHub and public/. Redeploy.
Finish a run under a nickname and open the leaderboard from another browser to check it. Earlier device-only scores stay on that device. New scores are client-reported. Only the top 20 shared results are retained.
