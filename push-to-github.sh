#!/bin/bash

echo "Pushing Atlas 2.0 updates to GitHub..."
cd "/Users/ronald.ferriero@tylertech.com/Documents/GitHub/Atlas-2.0"

# Show what will be pushed
echo ""
echo "Commits to be pushed:"
git log origin/main..HEAD --oneline

echo ""
echo "Pushing to GitHub..."
git push origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo "Your site will update at: https://ronaldferriero.github.io/Atlas-2.0/atlas-web/"
    echo "Wait 1-2 minutes for GitHub Pages to rebuild."
else
    echo ""
    echo "❌ Push failed. You may need to authenticate."
    echo ""
    echo "To fix authentication:"
    echo "1. Go to https://github.com/settings/tokens"
    echo "2. Generate new token (classic) with 'repo' scope"
    echo "3. When prompted for password, use the token instead"
fi
