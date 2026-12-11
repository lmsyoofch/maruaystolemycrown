# Maruay Stole My Crown! Ten-level chase

For an existing installation, copy public/ into the same repository and redeploy using the existing database. Lives, targets and points carry through Level 5 to Level 6. The leaderboard uses the original five-level score and drop bonus. Level 10 gives the final portrait.

# Shared Top 20 update
This is the complete game. Extract the ZIP and upload public/, api/ and vercel.json together at the repository root. In Vercel use the repository root as the project root.
Create an Upstash Redis database and add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from its REST credentials to the Vercel project's Production environment variables. Use the writable token. Keep credentials out of GitHub and public/. Redeploy.
Finish a run under a nickname and open the leaderboard from another browser to check it. Earlier device-only scores stay on that device. New scores are client-reported. Only the top 20 shared results are retained.
