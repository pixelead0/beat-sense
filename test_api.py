#!/usr/bin/env python3
"""
Script de prueba para BeatSenseAI API

Uso:
    python test_api.py <ruta_al_audio>
    
Ejemplo:
    python test_api.py /home/usuario/musica/cancion.mp3
"""

import sys
import requests
import json
from pathlib import Path

API_URL = "http://localhost:8000"


def test_health():
    """Prueba el endpoint de salud"""
    print("🔍 Probando conexión con el servidor...")
    try:
        response = requests.get(f"{API_URL}/")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Servidor activo: {data.get('service', 'Unknown')}")
            return True
        else:
            print(f"❌ Servidor respondió con código: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ No se pudo conectar al servidor.")
        print("   Asegúrate de que el backend esté corriendo:")
        print("   cd backend && uvicorn main:app --reload")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def analyze_audio(audio_path):
    """Analiza un archivo de audio"""
    print(f"\n📁 Analizando: {audio_path}")
    
    # Verificar que el archivo existe
    if not Path(audio_path).exists():
        print(f"❌ El archivo no existe: {audio_path}")
        return None
    
    # Verificar extensión
    allowed_extensions = {'.mp3', '.wav', '.flac', '.m4a', '.ogg', '.aac'}
    file_ext = Path(audio_path).suffix.lower()
    if file_ext not in allowed_extensions:
        print(f"❌ Formato no soportado: {file_ext}")
        print(f"   Formatos permitidos: {', '.join(allowed_extensions)}")
        return None
    
    try:
        # Enviar archivo
        print("⏳ Enviando archivo al servidor...")
        with open(audio_path, "rb") as f:
            files = {"file": (Path(audio_path).name, f, f"audio/{file_ext[1:]}")}
            response = requests.post(f"{API_URL}/analyze", files=files, timeout=60)
        
        # Verificar respuesta
        if response.status_code == 200:
            data = response.json()
            print("\n✅ Análisis completado exitosamente!\n")
            
            # Mostrar resultados
            print("📊 Resultados:")
            print(f"   BPM: {data['bpm']:.2f}")
            print(f"   Duración: {data['duration']:.2f} segundos")
            print(f"   Beats detectados: {len(data['beats'])}")
            print(f"   Onsets detectados: {len(data['onsets'])}")
            print(f"   Energy peaks: {len(data['peaks'])}")
            
            # Mostrar primeros beats
            if data['beats']:
                print(f"\n   Primeros 5 beats: {[f'{b:.2f}s' for b in data['beats'][:5]]}")
            
            # Guardar resultado
            output_file = Path(audio_path).stem + "_analysis.json"
            with open(output_file, "w") as out:
                json.dump(data, out, indent=2)
            print(f"\n💾 Resultado guardado en: {output_file}")
            
            return data
        else:
            print(f"❌ Error {response.status_code}: {response.text}")
            return None
            
    except requests.exceptions.Timeout:
        print("❌ Timeout: El análisis tardó demasiado tiempo")
        print("   Esto puede pasar con archivos muy grandes")
        return None
    except Exception as e:
        print(f"❌ Error al procesar: {e}")
        return None


def show_curl_example(audio_path):
    """Muestra un ejemplo de cómo usar cURL"""
    print("\n📝 Alternativa con cURL:")
    print(f"curl -X POST \"{API_URL}/analyze\" \\")
    print(f"  -F \"file=@{audio_path}\" \\")
    print("  | python -m json.tool")


def main():
    """Función principal"""
    print("=" * 60)
    print("🎵 BeatSenseAI - Script de Prueba")
    print("=" * 60)
    
    # Probar conexión
    if not test_health():
        print("\n💡 Para iniciar el servidor:")
        print("   cd backend")
        print("   uvicorn main:app --reload")
        sys.exit(1)
    
    # Verificar argumentos
    if len(sys.argv) < 2:
        print("\n📖 Uso:")
        print(f"   python {sys.argv[0]} <ruta_al_audio>")
        print("\nEjemplo:")
        print(f"   python {sys.argv[0]} /home/usuario/musica/cancion.mp3")
        print("\n💡 También puedes usar cURL directamente:")
        show_curl_example("/ruta/a/tu/audio.mp3")
        sys.exit(1)
    
    # Analizar audio
    audio_path = sys.argv[1]
    result = analyze_audio(audio_path)
    
    if result:
        print("\n🎉 ¡Prueba exitosa!")
    else:
        print("\n❌ La prueba falló. Revisa los errores arriba.")
        sys.exit(1)


if __name__ == "__main__":
    main()

