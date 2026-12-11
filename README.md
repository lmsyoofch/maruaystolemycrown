# Maruay Stole My Crown! Birthday Encore

To update the existing game, copy public/ into the existing repository and deploy through the same Vercel project. Keep its current Redis connection. The included api/leaderboard.js and vercel.json match the preceding release.

Levels 1 to 5 use the existing Worldwide Top 20. Reaching the crown-drop window in Level 5 unlocks Play the encore on the result portrait. Levels 6 to 10 start with three hearts and their own score. Retry encore starts at Level 6. Play ranked game starts at Level 1.

# Shared Top 20 update
This is the complete game. Extract the ZIP and upload public/, api/ and vercel.json together at the repository root. In Vercel use the repository root as the project root.
Create an Upstash Redis database and add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from its REST credentials to the Vercel project's Production environment variables. Use the writable token. Keep credentials out of GitHub and public/. Redeploy.
Finish a run under a nickname and open the leaderboard from another browser to check it. Earlier device-only scores stay on that device. New scores are client-reported. Only the top 20 shared results are retained.
