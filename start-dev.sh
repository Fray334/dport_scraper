#!/bin/bash

# DPORT Scraper - Development Startup Script
echo "╔═══════════════════════════════════════════════╗"
echo "║     DPORT Scraper - Starting Services        ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found!"
    echo "Please create a .env file with your credentials:"
    echo "DPORT_USERNAME=your_username"
    echo "DPORT_PASSWORD=your_password"
    echo ""
    exit 1
fi

echo "🚀 Starting Backend Server..."
echo "   URL: http://localhost:3001"
echo ""

# Start backend in background
npm run server &
BACKEND_PID=$!

sleep 2

echo "🎨 Starting Frontend Server..."
echo "   URL: http://localhost:5173"
echo ""

# Start frontend
npm run frontend &
FRONTEND_PID=$!

echo ""
echo "✅ Both servers are running!"
echo ""
echo "📝 Instructions:"
echo "   1. Open your browser to http://localhost:5173"
echo "   2. Enter a DOCUMENTO code and click 'Buscar'"
echo ""
echo "🛑 To stop: Press Ctrl+C"
echo ""

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait

