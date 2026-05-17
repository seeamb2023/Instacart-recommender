#!/bin/bash
# Instacart Recommendation System - Quick Start Script for macOS/Linux

echo ""
echo "========================================"
echo "  Instacart Recommendation System"
echo "  Quick Start Script (macOS/Linux)"
echo "========================================"
echo ""

show_menu() {
    echo ""
    echo "Select an option:"
    echo "1) Install Python dependencies"
    echo "2) Train ML models"
    echo "3) Start MongoDB seeding"
    echo "4) Start Flask API (port 5000)"
    echo "5) Start React Frontend (port 5173)"
    echo "6) View API documentation"
    echo "7) Exit"
    echo ""
    read -p "Enter your choice (1-7): " choice
}

install_deps() {
    echo ""
    echo "Installing Python dependencies..."
    cd backend
    pip install -r requirements.txt
    cd ..
    read -p "Press enter to continue..."
}

train_models() {
    echo ""
    echo "Training ML models..."
    echo "This may take 1-2 minutes..."
    python ml/train_model.py
    read -p "Press enter to continue..."
}

seed_mongo() {
    echo ""
    echo "Seeding MongoDB..."
    echo "Make sure MongoDB is running!"
    cd backend
    python mongo_db.py
    cd ..
    read -p "Press enter to continue..."
}

start_flask() {
    echo ""
    echo "Starting Flask API on http://localhost:5000"
    cd backend
    python app.py
}

start_react() {
    echo ""
    echo "Starting React Frontend on http://localhost:5173"
    cd frontend
    npm run dev
}

show_docs() {
    echo ""
    echo "========================================"
    echo "   API ENDPOINTS"
    echo "========================================"
    echo ""
    echo "GET    http://localhost:5000/api/meta"
    echo "       - Dataset stats and model metrics"
    echo ""
    echo "GET    http://localhost:5000/api/users"
    echo "       - List of sample user IDs"
    echo ""
    echo "POST   http://localhost:5000/api/recommend/user"
    echo "       - Body: {\"user_id\": 2535, \"top_n\": 10}"
    echo ""
    echo "POST   http://localhost:5000/api/recommend/similar"
    echo "       - Body: {\"product_id\": \"P651\", \"top_n\": 8}"
    echo ""
    echo "GET    http://localhost:5000/api/recommend/popular"
    echo "       - Query: ?category=Frozen&top_n=10"
    echo ""
    echo "GET    http://localhost:5000/api/eda/category-dist"
    echo "       - Category distribution"
    echo ""
    echo "For more info, see SETUP.md"
    echo ""
    read -p "Press enter to continue..."
}

while true; do
    show_menu
    case $choice in
        1) install_deps ;;
        2) train_models ;;
        3) seed_mongo ;;
        4) start_flask ;;
        5) start_react ;;
        6) show_docs ;;
        7) echo ""; echo "Goodbye!"; exit 0 ;;
        *) echo "Invalid choice. Please try again." ;;
    esac
done
