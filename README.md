# 📄 OCR y Gestión de Facturas con n8n

Este repositorio contiene un **workflow de n8n** para la **ingesta automática de facturas**, detección de duplicados, **extracción de texto mediante OCR + IA**, almacenamiento de metadatos en base de datos y organización de archivos en Google Drive.

El flujo está diseñado para ser **eficiente en costes**, evitando llamadas innecesarias a OCR/LLM cuando una factura ya existe.

# IMPORTANTE

* Carpeta n8n: autoFacturas.json -> Workflow para importar a tu n8n || docker-compose -> Listo para iniciar
* Carpeta factura-uploader: Codigo del front desarrollado en React


---

## 🚀 Funcionalidades principales

* 📥 Recepción de múltiples facturas vía **Webhook**
* 🔁 Procesamiento secuencial con **Loop Over Items**
* 🧾 Detección de facturas duplicadas en Google Drive
* 🤖 Extracción de texto mediante **OCR (LLMWhisperer)**
* 🧠 Extracción estructurada de metadatos con **LLM (Ollama / LLaMA)**
* 🗂️ Organización automática en Google Drive por fecha
* 🗄️ Inserción de metadatos en **PostgreSQL**
* 📊 Generación de resumen mensual y envío por email

---

## 🧠 Diseño y decisiones clave

### Evitar consumo innecesario de tokens

El OCR y la IA **solo se ejecutan si la factura no es duplicada**. Esto reduce costes y hace el workflow escalable.

### Gestión de binarios

* Los archivos binarios se guardan temporalmente usando **workflow static data**.
* Esto permite recuperar el archivo correcto tras nodos que consumen el binary (Google Drive, IF, etc.).

⚠️ Nota: este enfoque es seguro porque el workflow procesa los items de forma secuencial (sin paralelismo).

---

## 🧩 Estructura del workflow (simplificada)

1. Webhook recibe facturas
2. Normalización de archivos
3. Loop Over Items
4. Guardar archivo actual en static data
5. Comprobación de duplicado en Google Drive
6. IF:

   * Duplicado → se ignora
   * No duplicado → OCR + IA
7. Inserción en base de datos
8. Subida a Google Drive
9. Resumen final

---

## 🔐 Credenciales necesarias

Este workflow **NO incluye claves ni tokens**. Al importarlo deberás crear las siguientes credenciales en tu instancia de n8n:

* **Google Drive OAuth2** → para búsqueda y subida de archivos
* **LLMWhisperer API** → para OCR de documentos
* **Ollama API** → para extracción de metadatos con LLM
* **PostgreSQL** → almacenamiento de facturas
* **Gmail OAuth2** → envío de emails de resumen

---

## 🛠️ Requisitos

* Docker instalado en el equipo
* LLMWhisperer en tu n8n: https://docs.unstract.com/llmwhisperer/llm_whisperer/llm_whisperer_n8n_custom_node/

---

## 📦 Instalación

1. Clona este repositorio
2. Importa el workflow JSON en tu instancia de n8n
3. Crea las credenciales requeridas
4. Ajusta:

   * Carpetas de Google Drive
   * Tablas de PostgreSQL
   * Emails de destino

---

## 📌 Notas finales

Este workflow está pensado como una **base sólida y extensible**. Se puede adaptar fácilmente para:

* Otras fuentes de documentos
* Otros proveedores OCR / LLM
