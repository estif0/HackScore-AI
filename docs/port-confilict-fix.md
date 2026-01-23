# Quick fix - kill all dev processes
pkill -f "vite" || true
pkill -f "tsx watch" || true
pkill -f "next dev" || true

# Or kill specific ports
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3002 | xargs kill -9 2>/dev/null || true
lsof -ti:4000 | xargs kill -9 2>/dev/null || true