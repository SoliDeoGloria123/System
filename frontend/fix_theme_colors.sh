#!/bin/bash

echo "🔄 Recargando aplicación con corrección de colores..."

# Verificar que el frontend esté corriendo
if pgrep -f "expo start" > /dev/null; then
    echo "✅ Frontend detectado corriendo"
else
    echo "⚠️  Iniciando frontend..."
    cd /home/juan/System/frontend
    npm start &
    sleep 3
fi

echo "🎨 CORRECCIONES DE TEMA APLICADAS:"
echo "• ✅ Colores del modo claro arreglados (texto negro sobre fondo blanco)"
echo "• ✅ Colores del modo oscuro optimizados"
echo "• ✅ Cards con fondos apropiados para cada tema"
echo "• ✅ Texto legible en ambos modos"
echo "• ✅ Badges y elementos con contraste correcto"

echo ""
echo "🧪 PARA PROBAR:"
echo "1. Abre http://localhost:8081 en tu navegador"
echo "2. Loguéate normalmente"
echo "3. Prueba el botón de tema (sol/luna) en el header"
echo "4. Verifica que el texto sea visible en ambos modos"

echo ""
echo "📱 MODOS DE TEMA:"
echo "• 🌙 Modo Oscuro: Fondo oscuro, texto claro"
echo "• ☀️  Modo Claro: Fondo claro, texto oscuro"
