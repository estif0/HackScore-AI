#!/bin/bash

# HackScore-AI API Test Script
# Tests all Phase 3 endpoints

BASE_URL="http://localhost:4000"
echo "🧪 Testing HackScore-AI API"
echo "================================"
echo ""

# Test 1: Health check
echo "1️⃣  Testing health check endpoint..."
health_response=$(curl -s "${BASE_URL}/health")
if echo "$health_response" | grep -q "ok"; then
  echo "✅ Health check passed"
else
  echo "❌ Health check failed"
  echo "   Response: $health_response"
fi
echo ""

# Test 2: API root
echo "2️⃣  Testing API root endpoint..."
api_response=$(curl -s "${BASE_URL}/api")
if echo "$api_response" | grep -q "HackScore-AI"; then
  echo "✅ API root passed"
else
  echo "❌ API root failed"
  echo "   Response: $api_response"
fi
echo ""

# Test 3: Auth session (unauthenticated)
echo "3️⃣  Testing auth session endpoint (unauthenticated)..."
session_response=$(curl -s "${BASE_URL}/api/auth/session")
if echo "$session_response" | grep -q "user"; then
  echo "✅ Auth session passed"
else
  echo "❌ Auth session failed"
  echo "   Response: $session_response"
fi
echo ""

# Test 4: Chat endpoint (should fail - no auth)
echo "4️⃣  Testing chat endpoint without auth (should fail)..."
chat_response=$(curl -s "${BASE_URL}/api/chat")
if echo "$chat_response" | grep -q "Unauthorized\|authenticated"; then
  echo "✅ Chat auth protection passed"
else
  echo "❌ Chat auth protection failed"
  echo "   Response: $chat_response"
fi
echo ""

# Test 5: Upload endpoint (should fail - no auth)
echo "5️⃣  Testing upload endpoint without auth (should fail)..."
upload_response=$(curl -s "${BASE_URL}/api/upload" -F "files=@README.md")
if echo "$upload_response" | grep -q "Unauthorized\|authenticated"; then
  echo "✅ Upload auth protection passed"
else
  echo "❌ Upload auth protection failed"
  echo "   Response: $upload_response"
fi
echo ""

# Test 6: 404 handling
echo "6️⃣  Testing 404 handling..."
notfound_response=$(curl -s "${BASE_URL}/api/nonexistent")
if echo "$notfound_response" | grep -q "Not Found"; then
  echo "✅ 404 handling passed"
else
  echo "❌ 404 handling failed"
  echo "   Response: $notfound_response"
fi
echo ""

echo "================================"
echo "✨ Basic API tests completed!"
echo ""
echo "Note: Full authenticated endpoint testing requires:"
echo "  1. Google OAuth authentication flow"
echo "  2. Session cookies"
echo "  3. More comprehensive integration tests"
echo ""
echo "Next steps:"
echo "  - Test Google OAuth flow manually"
echo "  - Create authenticated test user"
echo "  - Test chat creation with authentication"
echo "  - Test file uploads with authentication"
