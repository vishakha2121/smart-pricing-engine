#!/bin/bash

# Start Backend Server

cd backend

# Activate virtual environment
source venv/bin/activate

# Set environment variables
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
export DEBUG=true

# Start server
echo "Starting FastAPI backend server..."
python run.py