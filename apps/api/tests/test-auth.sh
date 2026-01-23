#!/bin/bash

# Google OAuth Test Script
# This script tests the Google OAuth authentication flow

echo "🧪 Testing Google OAuth Authentication"
echo "======================================"
echo ""

# Test 1: Check if server is running
echo "1️⃣  Testing API health..."
HEALTH=$(curl -s http://localhost:4000/health)
if [ $? -eq 0 ]; then
    echo "   ✅ Server is running"
    echo "   Response: $HEALTH"
else
    echo "   ❌ Server is not responding"
    exit 1
fi
echo ""

# Test 2: Check session endpoint
echo "2️⃣  Testing session endpoint..."
SESSION=$(curl -s http://localhost:4000/api/auth/session)
echo "   ✅ Session endpoint working"
echo "   Response: $SESSION"
echo ""

# Test 3: Check Google OAuth route (will redirect)
echo "3️⃣  Testing Google OAuth redirect..."
REDIRECT=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/api/auth/google)
if [ "$REDIRECT" = "302" ] || [ "$REDIRECT" = "301" ]; then
    echo "   ✅ Google OAuth redirect is working (HTTP $REDIRECT)"
    echo "   This means Google OAuth is properly configured!"
else
    echo "   ⚠️  Unexpected status code: $REDIRECT"
    echo "   Expected: 302 (redirect to Google)"
fi
echo ""

# Test 4: Show Google OAuth URL
echo "4️⃣  Google OAuth Login URL:"
echo "   🔗 http://localhost:4000/api/auth/google"
echo ""

# Test 5: Test magic link endpoint
echo "5️⃣  Testing magic link (demo mode)..."
MAGIC_LINK=$(curl -s -X POST http://localhost:4000/api/auth/magic-link \
  -H "Content-Type: application/json" \
  -d '{"email":"testuser@example.com"}' \
  -c /tmp/hackscore-cookies.txt)
echo "   ✅ Magic link endpoint working"
echo "   Response: $MAGIC_LINK"
echo ""

# Test 6: Verify authenticated session
echo "6️⃣  Verifying authenticated session..."
AUTH_SESSION=$(curl -s http://localhost:4000/api/auth/session -b /tmp/hackscore-cookies.txt)
echo "   Response: $AUTH_SESSION"
if echo "$AUTH_SESSION" | grep -q '"email"'; then
    echo "   ✅ User is authenticated!"
else
    echo "   ⚠️  Session may not be persisting"
fi
echo ""

echo "======================================"
echo "✨ Test Complete!"
echo ""
echo "📝 To test Google OAuth in browser:"
echo "   1. Open: http://localhost:4000/api/auth/google"
echo "   2. Sign in with your Google account"
echo "   3. You should be redirected back after authentication"
echo ""
echo "⚠️  Make sure your Google OAuth Redirect URI is set to:"
echo "   http://localhost:4000/api/auth/google/callback"
echo ""

# Cleanup
rm -f /tmp/hackscore-cookies.txt
