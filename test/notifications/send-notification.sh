#!/bin/bash

################################################################################
# Notification Script
# Sends notifications to Slack, Discord, or Email
# Usage: ./send-notification.sh <type> <message>
################################################################################

TYPE="$1"
MESSAGE="$2"

if [ -z "$TYPE" ] || [ -z "$MESSAGE" ]; then
    echo "Usage: $0 <slack|discord|email> <message>"
    exit 1
fi

case "$TYPE" in
    slack)
        if [ -z "$SLACK_WEBHOOK_URL" ]; then
            echo "Error: SLACK_WEBHOOK_URL not set"
            exit 1
        fi
        
        curl -X POST "$SLACK_WEBHOOK_URL" \
            -H 'Content-Type: application/json' \
            -d "{\"text\":\"$MESSAGE\"}"
        ;;
        
    discord)
        if [ -z "$DISCORD_WEBHOOK_URL" ]; then
            echo "Error: DISCORD_WEBHOOK_URL not set"
            exit 1
        fi
        
        curl -X POST "$DISCORD_WEBHOOK_URL" \
            -H 'Content-Type: application/json' \
            -d "{\"content\":\"$MESSAGE\"}"
        ;;
        
    email)
        if [ -z "$EMAIL_TO" ]; then
            echo "Error: EMAIL_TO not set"
            exit 1
        fi
        
        echo "$MESSAGE" | mail -s "Ultimate Testing Suite Notification" "$EMAIL_TO"
        ;;
        
    *)
        echo "Unknown notification type: $TYPE"
        echo "Supported types: slack, discord, email"
        exit 1
        ;;
esac

echo "✅ Notification sent successfully!"

