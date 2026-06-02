#!/bin/bash

# Start Frontend Development Server

cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start React app
echo "Starting React frontend..."
npm start