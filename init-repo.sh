#!/bin/bash

echo "🚀 Initializing Git repository and creating GitHub repo..."

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if gh (GitHub CLI) is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI is not installed."
    echo "Please install it from: https://cli.github.com/"
    echo ""
    echo "Or you can manually create the repository on GitHub and run:"
    echo "  git init"
    echo "  git add ."
    echo "  git commit -m 'Initial commit'"
    echo "  git remote add origin https://github.com/toddmerrill/presentation-mcp-platform.git"
    echo "  git push -u origin main"
    exit 1
fi

# Initialize git repository
if [ ! -d .git ]; then
    echo "📁 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit: MCP Presentation Platform

- OAuth2 authentication with device flow
- Automated presentation generation from Claude content
- Infographic generation for data visualization
- Docker-based deployment
- Microservices architecture"
else
    echo "✅ Git repository already initialized"
fi

# Check if logged into GitHub CLI
if ! gh auth status &> /dev/null; then
    echo "🔐 Please authenticate with GitHub..."
    gh auth login
fi

# Create GitHub repository
echo "📤 Creating GitHub repository..."
if gh repo create presentation-mcp-platform \
    --public \
    --description "Enterprise-grade MCP platform for automated presentation generation with Claude" \
    --homepage "https://github.com/toddmerrill/presentation-mcp-platform" \
    --source=. \
    --remote=origin \
    --push; then
    echo "✅ GitHub repository created successfully!"
else
    echo "⚠️  Repository might already exist. Trying to set remote..."
    git remote add origin https://github.com/toddmerrill/presentation-mcp-platform.git 2>/dev/null || true
    git push -u origin main
fi

# Set up branch protection (optional)
echo "🛡️ Setting up branch protection..."
gh api repos/toddmerrill/presentation-mcp-platform/branches/main/protection \
    --method PUT \
    --field required_status_checks='{"strict":true,"contexts":["continuous-integration"]}' \
    --field enforce_admins=false \
    --field required_pull_request_reviews='{"required_approving_review_count":1}' \
    --field restrictions=null \
    2>/dev/null || echo "ℹ️  Branch protection requires a Pro account"

# Add topics to the repository
echo "🏷️ Adding repository topics..."
gh repo edit toddmerrill/presentation-mcp-platform \
    --add-topic mcp \
    --add-topic claude \
    --add-topic presentation \
    --add-topic powerpoint \
    --add-topic automation \
    --add-topic docker

echo "
✅ Git repository initialized and pushed to GitHub!

Repository URL: https://github.com/toddmerrill/presentation-mcp-platform

Next steps:
1. Star the repository: gh repo star toddmerrill/presentation-mcp-platform
2. Set up secrets for CI/CD in repository settings
3. Run './setup.sh' to start the platform locally
4. Check the README.md for detailed documentation

To clone on another machine:
git clone https://github.com/toddmerrill/presentation-mcp-platform.git
"
