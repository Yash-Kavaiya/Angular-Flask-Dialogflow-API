#!/bin/bash

# Dialogflow CX Chatbot Templates - Quick Start Script
# This script helps set up the development environment quickly

set -e

echo "🚀 Dialogflow CX Chatbot Templates - Quick Start"
echo "================================================="
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed."
    echo "Please install Python 3.8 or higher and try again."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    echo "Please install Node.js 18 or higher and try again."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo

# Setup backend
echo "🔧 Setting up Flask backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "✅ Created Python virtual environment"
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
echo "✅ Installed Python dependencies"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Created .env file from template"
    echo "⚠️  Please edit .env file with your Google Cloud settings"
else
    echo "✅ .env file already exists"
fi

cd ..

# Setup frontend
echo "🔧 Setting up Angular frontend..."
cd Angular-flask-Dialogflow-api

# Install Node.js dependencies
npm install
echo "✅ Installed Node.js dependencies"

# Build the application
npm run build
echo "✅ Built Angular application"

cd ..

echo
echo "🎉 Setup completed successfully!"
echo
echo "📋 Next steps:"
echo "1. Configure your Google Cloud settings in backend/.env"
echo "2. Start the Flask backend: cd backend && source venv/bin/activate && python app.py"
echo "3. Start the Angular frontend: cd Angular-flask-Dialogflow-api && npm start"
echo "4. Open http://localhost:4200 in your browser"
echo
echo "📚 Documentation:"
echo "- Main README: ./README.md"
echo "- Backend README: ./backend/README.md"
echo "- Templates: ./templates/"
echo
echo "🆘 Need help? Check the documentation or create an issue on GitHub"