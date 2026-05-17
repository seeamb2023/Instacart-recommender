#!/usr/bin/env python3
"""
Project Setup Verification & Migration Script
Checks if all files are in place and copies CSV to the correct location
"""

import os
import shutil
import sys

project_root = os.path.dirname(os.path.abspath(__file__))

def check_directory(path, description):
    """Check if directory exists"""
    if os.path.isdir(path):
        print(f"✓ {description}: {path}")
        return True
    else:
        print(f"✗ Missing {description}: {path}")
        return False

def check_file(path, description):
    """Check if file exists"""
    if os.path.isfile(path):
        print(f"✓ {description}: {path}")
        return True
    else:
        print(f"✗ Missing {description}: {path}")
        return False

def migrate_csv():
    """Move CSV to data/ folder if needed"""
    src = os.path.join(project_root, "instacart_recommendation_dataset_5000.csv")
    dst = os.path.join(project_root, "data", "instacart_recommendation_dataset_5000.csv")
    
    if os.path.isfile(src) and not os.path.isfile(dst):
        print("\n📋 Migrating CSV to data/ folder...")
        try:
            shutil.copy2(src, dst)
            print(f"✓ CSV copied to: {dst}")
            return True
        except Exception as e:
            print(f"✗ Error copying CSV: {e}")
            return False
    elif os.path.isfile(dst):
        print("\n✓ CSV already in correct location")
        return True
    else:
        print("\n✗ CSV not found anywhere!")
        return False

def main():
    print("=" * 60)
    print("  Instacart Recommendation System - Setup Verification")
    print("=" * 60)
    print()
    
    checks = {
        "Directories": [
            (os.path.join(project_root, "data"), "Data folder"),
            (os.path.join(project_root, "ml"), "ML folder"),
            (os.path.join(project_root, "backend"), "Backend folder"),
            (os.path.join(project_root, "frontend"), "Frontend folder"),
            (os.path.join(project_root, "backend", "models"), "Models folder"),
            (os.path.join(project_root, "frontend", "src"), "Frontend src folder"),
        ],
        "Files": [
            (os.path.join(project_root, "ml", "train_model.py"), "ML training script"),
            (os.path.join(project_root, "backend", "app.py"), "Flask app"),
            (os.path.join(project_root, "backend", "mongo_db.py"), "MongoDB integration"),
            (os.path.join(project_root, "backend", "requirements.txt"), "Python dependencies"),
            (os.path.join(project_root, "backend", ".env.example"), "Environment template"),
            (os.path.join(project_root, "frontend", "package.json"), "React package.json"),
            (os.path.join(project_root, "frontend", "vite.config.js"), "Vite config"),
            (os.path.join(project_root, "frontend", "src", "App.jsx"), "React App component"),
            (os.path.join(project_root, "frontend", "src", "App.css"), "React styling"),
            (os.path.join(project_root, "README.md"), "README"),
            (os.path.join(project_root, "SETUP.md"), "Setup guide"),
            (os.path.join(project_root, "DEVELOPMENT.md"), "Development guide"),
        ]
    }
    
    print("📁 DIRECTORY STRUCTURE")
    print("-" * 60)
    dir_ok = True
    for path, desc in checks["Directories"]:
        if not check_directory(path, desc):
            dir_ok = False
    
    print("\n📄 FILES")
    print("-" * 60)
    files_ok = True
    for path, desc in checks["Files"]:
        if not check_file(path, desc):
            files_ok = False
    
    print("\n📊 CSV MIGRATION")
    print("-" * 60)
    csv_ok = migrate_csv()
    
    print("\n" + "=" * 60)
    if dir_ok and files_ok and csv_ok:
        print("✅ All checks passed! Ready to set up.")
        print("\nNext steps:")
        print("1. Install Python dependencies: cd backend && pip install -r requirements.txt")
        print("2. Train ML models: python ml/train_model.py")
        print("3. Setup MongoDB (local or Atlas)")
        print("4. Configure .env file")
        print("5. Seed MongoDB: cd backend && python mongo_db.py")
        print("6. Start Flask API: cd backend && python app.py")
        print("7. Start React: cd frontend && npm install && npm run dev")
        print("\nOr use the startup script:")
        print("  Windows: start.bat")
        print("  macOS/Linux: bash start.sh")
        return 0
    else:
        print("❌ Some checks failed. Please fix the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
