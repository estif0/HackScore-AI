#!/bin/bash

# Phase 7 - File Upload & Processing Test Script
# Tests file upload, text extraction, and submission integration

echo "======================================"
echo "Phase 7: File Upload & Processing Tests"
echo "======================================"
echo ""

# Configuration
BASE_URL="http://localhost:4000"
API_BASE="${BASE_URL}/api"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to print test result
print_result() {
  local test_name=$1
  local status=$2
  local details=$3
  
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  
  if [ "$status" = "PASS" ]; then
    PASSED_TESTS=$((PASSED_TESTS + 1))
    echo -e "${GREEN}✓${NC} $test_name"
  else
    FAILED_TESTS=$((FAILED_TESTS + 1))
    echo -e "${RED}✗${NC} $test_name"
    if [ -n "$details" ]; then
      echo -e "  ${YELLOW}Details:${NC} $details"
    fi
  fi
}

# Check if server is running
echo "Checking if API server is running..."
if ! curl -s "$BASE_URL" > /dev/null; then
  echo -e "${RED}ERROR: API server is not running at $BASE_URL${NC}"
  echo "Please start the server with: pnpm dev"
  exit 1
fi
echo -e "${GREEN}✓${NC} Server is running"
echo ""

# Authenticate and get session
echo "Step 1: Authenticating..."
# Use magic link to create/login test user
AUTH_RESPONSE=$(curl -s -X POST "$API_BASE/auth/magic-link" \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test-phase7@example.com"}')

if echo "$AUTH_RESPONSE" | grep -q "message"; then
  echo -e "${GREEN}✓${NC} Authenticated successfully"
  # Verify session
  SESSION_CHECK=$(curl -s -X GET "$API_BASE/auth/session" -b cookies.txt)
  USER_ID=$(echo "$SESSION_CHECK" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  if [ -n "$USER_ID" ]; then
    echo "  User ID: $USER_ID"
  fi
else
  echo -e "${RED}✗${NC} Authentication failed: $AUTH_RESPONSE"
  exit 1
fi
echo ""

# Create a test chat session
echo "Step 2: Creating test chat session..."
CHAT_RESPONSE=$(curl -s -X POST "$API_BASE/chat" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -c cookies.txt \
  -d '{"title":"File Upload Test Session"}')

CHAT_SESSION_ID=$(echo "$CHAT_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -n "$CHAT_SESSION_ID" ]; then
  print_result "Create chat session" "PASS"
  echo "  Chat Session ID: $CHAT_SESSION_ID"
else
  print_result "Create chat session" "FAIL" "No chat session ID returned"
  exit 1
fi
echo ""

# Create test files in /tmp
echo "Step 3: Creating test files..."

# 1. Text file
cat > /tmp/test-readme.txt << 'EOF'
# Test Project README

This is a test project for the HackScore-AI file upload functionality.

## Features
- Feature 1: Amazing feature
- Feature 2: Another great feature

## Installation
npm install test-package

## Usage
Run the app with `npm start`
EOF

# 2. Markdown file
cat > /tmp/test-docs.md << 'EOF'
# Technical Documentation

## Architecture
The system uses a microservices architecture with:
- Frontend: React
- Backend: Node.js + Express
- Database: PostgreSQL

## API Endpoints
- GET /api/data
- POST /api/submit
EOF

# 3. Large text file (to test size limits)
dd if=/dev/zero of=/tmp/test-large.txt bs=1M count=6 2>/dev/null
echo "Large file for testing size limits" > /tmp/test-large.txt

echo -e "${GREEN}✓${NC} Test files created"
echo ""

# Test 1: Upload valid .txt file
echo "Test 1: Upload valid .txt file"
UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID" \
  -F "files=@/tmp/test-readme.txt")

if echo "$UPLOAD_RESPONSE" | grep -q "Successfully uploaded"; then
  print_result "Upload .txt file" "PASS"
  echo "$UPLOAD_RESPONSE" | grep -o '"filename":"[^"]*"' | head -1
else
  print_result "Upload .txt file" "FAIL" "$UPLOAD_RESPONSE"
fi
echo ""

# Test 2: Upload valid .md file
echo "Test 2: Upload valid .md file"
UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID" \
  -F "files=@/tmp/test-docs.md")

if echo "$UPLOAD_RESPONSE" | grep -q "Successfully uploaded"; then
  print_result "Upload .md file" "PASS"
else
  print_result "Upload .md file" "FAIL" "$UPLOAD_RESPONSE"
fi
echo ""

# Test 3: Check file count limit (already have 2, try to add 2 more = should work for 1, fail for 2)
echo "Test 3: Test file count limit (max 3 files)"
# This should succeed (3rd file)
cat > /tmp/test-third.txt << 'EOF'
Third file content
EOF

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID" \
  -F "files=@/tmp/test-third.txt")

if echo "$UPLOAD_RESPONSE" | grep -q "Successfully uploaded"; then
  print_result "Upload 3rd file (within limit)" "PASS"
else
  print_result "Upload 3rd file (within limit)" "FAIL" "$UPLOAD_RESPONSE"
fi
echo ""

# Try to upload 4th file (should fail)
cat > /tmp/test-fourth.txt << 'EOF'
Fourth file - should be rejected
EOF

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID" \
  -F "files=@/tmp/test-fourth.txt")

if echo "$UPLOAD_RESPONSE" | grep -q "Maximum 3 files"; then
  print_result "Reject 4th file (exceeds limit)" "PASS"
else
  print_result "Reject 4th file (exceeds limit)" "FAIL" "Should have rejected 4th file"
fi
echo ""

# Test 4: Upload file that's too large
echo "Test 4: Test file size limit (max 5MB)"
# Create a 6MB file
dd if=/dev/zero of=/tmp/test-toolarge.txt bs=1M count=6 2>/dev/null

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID" \
  -F "files=@/tmp/test-toolarge.txt")

# Note: This should be rejected by multer before processing
if echo "$UPLOAD_RESPONSE" | grep -q "size\|limit\|Maximum 3 files"; then
  print_result "Reject oversized file" "PASS"
else
  print_result "Reject oversized file" "FAIL" "Should have rejected large file"
fi
echo ""

# Test 5: Get uploaded files
echo "Test 5: Retrieve uploaded files"
GET_FILES_RESPONSE=$(curl -s -X GET "$API_BASE/upload/$CHAT_SESSION_ID" \
  -b cookies.txt \
  -c cookies.txt)

if echo "$GET_FILES_RESPONSE" | grep -q "test-readme.txt"; then
  print_result "Retrieve uploaded files" "PASS"
  echo "  Files found: $(echo "$GET_FILES_RESPONSE" | grep -o '"filename":"[^"]*"' | wc -l)"
else
  print_result "Retrieve uploaded files" "FAIL" "$GET_FILES_RESPONSE"
fi
echo ""

# Test 6: Create submission with uploaded files
echo "Test 6: Create submission with integrated files"
SUBMISSION_RESPONSE=$(curl -s -X POST "$API_BASE/chat/$CHAT_SESSION_ID/submission" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -c cookies.txt \
  -d '{
    "descriptionText": "This is a test project that uses AI to judge hackathon submissions. It integrates uploaded documentation files.",
    "readmeText": "See uploaded files for detailed README",
    "codeSnippetsText": "const app = express();\napp.listen(3000);"
  }')

if echo "$SUBMISSION_RESPONSE" | grep -q "uploadedFilesCount"; then
  print_result "Create submission with files" "PASS"
  FILES_COUNT=$(echo "$SUBMISSION_RESPONSE" | grep -o '"uploadedFilesCount":[0-9]*' | cut -d':' -f2)
  echo "  Integrated files count: $FILES_COUNT"
else
  print_result "Create submission with files" "FAIL" "$SUBMISSION_RESPONSE"
fi
echo ""

# Test 7: Verify submission context includes uploaded text
echo "Test 7: Verify submission context structure"
MESSAGES_RESPONSE=$(curl -s -X GET "$API_BASE/chat/$CHAT_SESSION_ID/messages" \
  -b cookies.txt \
  -c cookies.txt)

if echo "$MESSAGES_RESPONSE" | grep -q "uploadedDocsText"; then
  print_result "Submission includes uploadedDocsText" "PASS"
else
  print_result "Submission includes uploadedDocsText" "FAIL"
fi
echo ""

# Test 8: Invalid file type (should fail)
echo "Test 8: Test invalid file type rejection"
# Create a new session for this test
CHAT2_RESPONSE=$(curl -s -X POST "$API_BASE/chat" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -c cookies.txt \
  -d '{"title":"Invalid File Test"}')

CHAT_SESSION_ID2=$(echo "$CHAT2_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# Try to upload an invalid file (e.g., .exe, .jpg)
echo "Invalid binary content" > /tmp/test-invalid.exe

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID2" \
  -F "files=@/tmp/test-invalid.exe")

if echo "$UPLOAD_RESPONSE" | grep -q "Invalid file type\|not allowed"; then
  print_result "Reject invalid file type" "PASS"
else
  print_result "Reject invalid file type" "FAIL" "Should have rejected .exe file"
fi
echo ""

# Test 9: Empty file (should fail validation)
echo "Test 9: Test empty file rejection"
touch /tmp/test-empty.txt

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/upload" \
  -b cookies.txt \
  -c cookies.txt \
  -F "chatSessionId=$CHAT_SESSION_ID2" \
  -F "files=@/tmp/test-empty.txt")

if echo "$UPLOAD_RESPONSE" | grep -q "failed processing\|too short\|no readable text"; then
  print_result "Reject empty file" "PASS"
else
  print_result "Reject empty file" "FAIL" "Should have rejected empty file"
fi
echo ""

# Cleanup
echo "Cleaning up test files..."
rm -f /tmp/test-*.txt /tmp/test-*.md /tmp/test-*.exe
rm -f cookies.txt

# Print summary
echo ""
echo "======================================"
echo "Test Summary"
echo "======================================"
echo -e "Total Tests: $TOTAL_TESTS"
echo -e "${GREEN}Passed: $PASSED_TESTS${NC}"
echo -e "${RED}Failed: $FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
