@echo off
REM Instacart Recommendation System - Quick Start Script for Windows

echo.
echo ========================================
echo   Instacart Recommendation System
echo   Quick Start Script (Windows)
echo ========================================
echo.

:menu
echo.
echo Select an option:
echo 1) Install Python dependencies
echo 2) Train ML models
echo 3) Start MongoDB seeding
echo 4) Start Flask API (port 5000)
echo 5) Start React Frontend (port 5173)
echo 6) View API documentation
echo 7) Exit
echo.

set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto install
if "%choice%"=="2" goto train
if "%choice%"=="3" goto mongo
if "%choice%"=="4" goto flask
if "%choice%"=="5" goto react
if "%choice%"=="6" goto docs
if "%choice%"=="7" goto end
goto menu

:install
echo.
echo Installing Python dependencies...
cd backend
pip install -r requirements.txt
cd ..
pause
goto menu

:train
echo.
echo Training ML models...
echo This may take 1-2 minutes...
python ml/train_model.py
pause
goto menu

:mongo
echo.
echo Seeding MongoDB...
echo Make sure MongoDB is running!
cd backend
python mongo_db.py
cd ..
pause
goto menu

:flask
echo.
echo Starting Flask API on http://localhost:5000
cd backend
python app.py
goto end

:react
echo.
echo Starting React Frontend on http://localhost:5173
cd frontend
npm run dev
goto end

:docs
echo.
echo.
echo ========================================
echo   API ENDPOINTS
echo ========================================
echo.
echo GET    http://localhost:5000/api/meta
echo        - Dataset stats and model metrics
echo.
echo GET    http://localhost:5000/api/users
echo        - List of sample user IDs
echo.
echo POST   http://localhost:5000/api/recommend/user
echo        - Body: {"user_id": 2535, "top_n": 10}
echo.
echo POST   http://localhost:5000/api/recommend/similar
echo        - Body: {"product_id": "P651", "top_n": 8}
echo.
echo GET    http://localhost:5000/api/recommend/popular
echo        - Query: ?category=Frozen^&top_n=10
echo.
echo GET    http://localhost:5000/api/eda/category-dist
echo        - Category distribution
echo.
echo For more info, see SETUP.md
echo.
pause
goto menu

:end
echo.
echo Goodbye!
