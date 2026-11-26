# Política de Seguridad y Modelo de Amenazas — Apuntes

Este documento describe la arquitectura de seguridad, protección de datos y el modelo de amenazas de **Apuntes**.

---

## 🛡️ Principios Fundamentales

### 1. Privacidad por Diseño (Zero-Leak Policy)
- **Procesamiento de Notas y Cálculos 100% Local:** El análisis de fórmulas matemáticas y balances de ingresos y egresos se ejecuta íntegramente en el motor JavaScript del cliente ([calculator.ts](../src/lib/calculator.ts)).
- **Sin Telemetría a Modelos Externos:** Ningún apunte personal, información bancaria, monto o presupuesto es enviado a APIs de LLMs o servicios de inferencia externos.
- **Compresión de Imágenes en el Dispositivo:** La reducción de peso y metadatos EXIF de imágenes se realiza localmente mediante Web Workers antes de cualquier subida.

### 2. Control de Acceso y Row Level Security (RLS)
- **Políticas en Base de Datos:** Cuando se utiliza Supabase (PostgreSQL), todas las tablas (`notes`, `folders`) tienen **Row Level Security (RLS)** activado estrictamente.
- **Aislamiento por Usuario:** Los usuarios autenticados únicamente pueden leer, actualizar o eliminar registros donde `auth.uid() = user_id`, salvo en recursos expresamente compartidos.
- **Notas Bloqueadas con PIN:** Las notas con bloqueo por PIN ocultan su previsualización en la lista y requieren autenticación local mediante hash en sesión (`unlockedNoteIds`).

### 3. Manejo de Secretos y Variables de Entorno
- El archivo `.env` está protegido permanentemente en `.gitignore`.
- La clave `VITE_SUPABASE_ANON_KEY` solo otorga permisos restringidos por RLS.
- En caso de no configurar Supabase, la aplicación opera en **Modo Local Autónomo** utilizando `localStorage` comprimido, sin requerir conexión a internet.

---

## 🚨 Reporte de Vulnerabilidades
Si descubres una posible vulnerabilidad de seguridad en este proyecto, por favor repórtala de manera confidencial contactando a través del repositorio o vía correo electrónico.
