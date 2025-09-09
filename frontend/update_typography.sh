#!/bin/bash

echo "🎨 Actualizando Dashboard con Tipografía Corregida..."

# Hacer backup del App.tsx actual
if [ -f "App.tsx" ]; then
    cp App.tsx "App_backup_typography_$(date +%Y%m%d_%H%M%S).tsx"
    echo "✅ Backup creado de App.tsx"
fi

# Actualizar el App.tsx para usar el dashboard con tipografía
cp AppMobilePerfect.tsx App.tsx
echo "✅ App.tsx actualizado"

echo ""
echo "🔧 CORRECCIONES APLICADAS:"
echo "• ✅ Colores del tema CORREGIDOS para modo claro"
echo "• ✅ Texto negro sobre fondo blanco en modo claro"
echo "• ✅ Texto blanco sobre fondo oscuro en modo oscuro"
echo "• ✅ Sistema tipográfico implementado"
echo "• ✅ Fuentes del sistema optimizadas para React Native"

echo ""
echo "📚 TIPOGRAFÍA APLICADA:"
echo "• ✅ FIGTREE (System/Roboto): Navegación, formularios, datos, botones"
echo "• ✅ INSTRUMENT SERIF (Times/Serif): Solo palabras destacadas en títulos"
echo "• ✅ Pesos de fuente: Regular, Medium, SemiBold, Bold"
echo "• ✅ Cursiva serif para acentos especiales"

echo ""
echo "🎯 ELEMENTOS TIPOGRÁFICOS:"
echo "• Header: 'Dashboard' (Figtree SemiBold) + 'Principal' (Serif Italic)"
echo "• Sidebar: Títulos (Figtree Medium/SemiBold) + Subtítulos (Figtree Regular)"
echo "• Stats: Números (Figtree Bold) + Títulos (Figtree Regular)"
echo "• Quick Actions: 'Acciones' (Figtree SemiBold) + 'Rápidas' (Serif Italic)"
echo "• Badges: Figtree Bold"

echo ""
echo "Para probar:"
echo "1. El frontend debería recargar automáticamente"
echo "2. Prueba cambiar entre modo claro y oscuro"
echo "3. Verifica que el texto sea legible en ambos modos"
echo "4. Observa las fuentes tipográficas aplicadas"

echo ""
echo "Para restaurar versión anterior:"
echo "cp App_backup_typography_*.tsx App.tsx"
