#!/bin/bash

# Script para iniciar la aplicación con componente de prueba

echo "🚀 Iniciando aplicación con herramienta de diagnóstico..."

# Hacer backup del App.tsx original
if [ -f "App.tsx" ]; then
    cp App.tsx App_backup_$(date +%Y%m%d_%H%M%S).tsx
    echo "✅ Backup creado: App_backup_*.tsx"
fi

# Reemplazar App.tsx con la versión de prueba
cp AppWithTest.tsx App.tsx
echo "✅ App.tsx reemplazado con versión de prueba"

echo "🔧 Ahora puedes:"
echo "1. Iniciar la aplicación: npm start"
echo "2. Abrir en web: w"
echo "3. Hacer clic en el botón '🔧 Test Backend Connection' para probar la conectividad"

echo ""
echo "Para restaurar después:"
echo "cp App_backup_*.tsx App.tsx"
