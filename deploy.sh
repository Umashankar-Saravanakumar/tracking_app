#!/bin/bash

# Activity Tracker Deployment Script
# This script helps deploy the application in different environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
}

# Setup environment
setup_env() {
    if [ ! -f .env ]; then
        log_info "Creating .env file from template..."
        cp .env.example .env
        log_warn "Please edit .env file with your configuration before running the application."
    fi
}

# Development deployment
deploy_dev() {
    log_info "Starting development deployment..."
    
    # Start backend
    log_info "Starting backend server..."
    cd backend
    if [ ! -d node_modules ]; then
        npm install
    fi
    npm run dev &
    BACKEND_PID=$!
    cd ..
    
    # Start web frontend
    log_info "Starting web frontend..."
    cd web
    if [ ! -d node_modules ]; then
        npm install
    fi
    npm start &
    WEB_PID=$!
    cd ..
    
    log_info "Development servers started!"
    log_info "Backend: http://localhost:3001"
    log_info "Web App: http://localhost:3000"
    log_info "Press Ctrl+C to stop all servers"
    
    # Wait for user interrupt
    trap "kill $BACKEND_PID $WEB_PID 2>/dev/null; exit" INT
    wait
}

# Production deployment with Docker
deploy_prod() {
    log_info "Starting production deployment with Docker..."
    
    check_docker
    setup_env
    
    # Build and start containers
    log_info "Building and starting containers..."
    docker-compose up --build -d
    
    log_info "Production deployment complete!"
    log_info "Application available at: http://localhost:3000"
    log_info "API available at: http://localhost:3001"
    log_info ""
    log_info "To view logs: docker-compose logs -f"
    log_info "To stop: docker-compose down"
}

# Stop production deployment
stop_prod() {
    log_info "Stopping production deployment..."
    docker-compose down
    log_info "Production deployment stopped."
}

# Show usage
usage() {
    echo "Usage: $0 {dev|prod|stop}"
    echo ""
    echo "Commands:"
    echo "  dev   - Start development servers"
    echo "  prod  - Deploy with Docker (production)"
    echo "  stop  - Stop production deployment"
    echo ""
    echo "Examples:"
    echo "  $0 dev    # Start development environment"
    echo "  $0 prod   # Deploy production environment"
    echo "  $0 stop   # Stop production environment"
}

# Main script
case "$1" in
    dev)
        deploy_dev
        ;;
    prod)
        deploy_prod
        ;;
    stop)
        stop_prod
        ;;
    *)
        usage
        exit 1
        ;;
esac
