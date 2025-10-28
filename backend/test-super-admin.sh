#!/bin/bash

# Super Admin Test Script
SECRET_KEY="SA_2024_ULTRA_SECRET_KEY_CHANGE_THIS_IN_PRODUCTION_xyz789"
API_BASE="http://localhost:5000/api"

echo "🔧 Setting up Super Admin..."

# Step 1: Create Super Admin
SETUP_RESPONSE=$(curl -s -X POST $API_BASE/setup/super-admin \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"superadmin@system.com\",
    \"password\": \"SuperSecurePassword123!\",
    \"name\": \"Super Administrator\",
    \"secretKey\": \"$SECRET_KEY\"
  }")

echo "Setup Response: $SETUP_RESPONSE"

echo -e "\n\n🔐 Logging in as Super Admin..."

# Step 2: Login to get JWT token
LOGIN_RESPONSE=$(curl -s -X POST $API_BASE/auth/super-admin/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"superadmin@system.com\",
    \"password\": \"SuperSecurePassword123!\",
    \"secretKey\": \"$SECRET_KEY\"
  }")

echo "Login Response: $LOGIN_RESPONSE"

# Extract token from response (requires jq)
if command -v jq &> /dev/null; then
    TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')
    echo "Token: $TOKEN"
    
    if [ "$TOKEN" != "null" ] && [ "$TOKEN" != "" ]; then
        echo -e "\n\n📊 Getting system stats..."
        
        # Step 3: Test protected endpoint
        STATS_RESPONSE=$(curl -s -X GET $API_BASE/super-admin/analytics/overview \
          -H "Authorization: Bearer $TOKEN")
        
        echo "Stats Response: $STATS_RESPONSE"
    fi
else
    echo "Install jq to extract token automatically: sudo apt-get install jq"
fi

echo -e "\n\n✅ Test complete!"