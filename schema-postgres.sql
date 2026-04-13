-- PostgreSQL Schema for Concesionaria Dashboard
-- This schema is designed to replace the current localStorage JSON storage

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USUARIOS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    nombre VARCHAR(255) NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CONTACTOS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS contactos (
    id_contacto UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_usuario UUID REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    nombre_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telefono VARCHAR(50) NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries by user
CREATE INDEX idx_contactos_usuario ON contactos(id_usuario);

-- ============================================
-- VEHICULOS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vehiculos (
    id_vehiculo UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_usuario UUID REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    fabricante VARCHAR(100) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    anio INTEGER NOT NULL,
    color VARCHAR(50) NOT NULL,
    kilometros VARCHAR(50) NOT NULL,
    tipo_caja VARCHAR(20) NOT NULL CHECK (tipo_caja IN ('manual', 'automatico')),
    precio_revista VARCHAR(50) NOT NULL,
    precio_vidriera VARCHAR(50) NOT NULL,
    id_contacto UUID REFERENCES contactos(id_contacto) ON DELETE SET NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'vendido', 'devuelto')),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries by user and state
CREATE INDEX idx_vehiculos_usuario_estado ON vehiculos(id_usuario, estado);

-- ============================================
-- NOTAS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notas (
    id_nota UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_usuario UUID REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_contacto UUID REFERENCES contactos(id_contacto) ON DELETE SET NULL,
    id_vehiculo UUID REFERENCES vehiculos(id_vehiculo) ON DELETE SET NULL,
    contenido TEXT NOT NULL,
    oculta BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries by user and vehicle
CREATE INDEX idx_notas_usuario_vehiculo ON notas(id_usuario, id_vehiculo);

-- ============================================
-- TRANSACCIONES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transacciones (
    id_transaccion UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_vehiculo UUID REFERENCES vehiculos(id_vehiculo) ON DELETE CASCADE,
    id_usuario UUID REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_contacto UUID REFERENCES contactos(id_contacto) ON DELETE SET NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('venta', 'devolucion')),
    notas TEXT,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries by vehicle
CREATE INDEX idx_transacciones_vehiculo ON transacciones(id_vehiculo);

-- ============================================
-- FUNCTIONS FOR AUTOMATIC TIMESTAMPS
-- ============================================
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_modificacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for usuarios
CREATE TRIGGER trigger_usuarios_timestamp
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- Trigger for contactos
CREATE TRIGGER trigger_contactos_timestamp
    BEFORE UPDATE ON contactos
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- Trigger for vehiculos
CREATE TRIGGER trigger_vehiculos_timestamp
    BEFORE UPDATE ON vehiculos
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- Trigger for notas
CREATE TRIGGER trigger_notas_timestamp
    BEFORE UPDATE ON notas
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================
-- INSERT INTO usuarios (email, nombre) VALUES ('admin@concesionaria.com', 'Admin');
-- INSERT INTO contactos (id_usuario, nombre_completo, email, telefono) 
-- VALUES ('uuid-from-usuario', 'Juan Pérez', 'juan@email.com', '+54 11 1234 5678');

-- ============================================
-- MIGRATION NOTES
-- ============================================
/* 
To migrate from JSON to PostgreSQL:

1. Run this script on your PostgreSQL database
2. Create a connection file (e.g., src/lib/db.ts) with your connection string
3. Replace localStorage functions in src/utils/storage.ts with database queries
4. Use Prisma or raw SQL queries to interact with the database

Example Prisma schema would look like:

model Usuario {
  id        String   @id @default(uuid()) @db.Uuid
  email     String   @unique
  nombre    String
  createdAt DateTime @default(now()) @map("fecha_creacion")
  updatedAt DateTime @updatedAt @map("fecha_modificacion")
  
  vehiculos Vehiculo[]
  contactos Contacto[]
  notas     Nota[]
  transacciones Transaccion[]
}

model Contacto {
  id            String   @id @default(uuid()) @db.Uuid
  usuarioId     String   @db.Uuid
  nombreCompleto String
  email         String
  telefono      String
  createdAt     DateTime @default(now()) @map("fecha_creacion")
  updatedAt     DateTime @updatedAt @map("fecha_modificacion")
  
  usuario       Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  vehiculos     Vehiculo[]
  notas         Nota[]
  transacciones Transaccion[]
}

model Vehiculo {
  id          String   @id @default(uuid()) @db.Uuid
  usuarioId   String   @db.Uuid
  fabricante  String
  modelo       String
  anio        Int
  color       String
  kilometros  String
  tipoCaja    String
  precioRevista String
  precioVidriera String
  contactoId  String?  @db.Uuid
  estado      String   @default("disponible")
  createdAt   DateTime @default(now()) @map("fecha_creacion")
  updatedAt   DateTime @updatedAt @map("fecha_modificacion")
  
  usuario     Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  contacto    Contacto? @relation(fields: [contactoId], references: [id], onDelete: SetNull)
  notas       Nota[]
  transacciones Transaccion[]
}

model Nota {
  id          String   @id @default(uuid()) @db.Uuid
  usuarioId   String   @db.Uuid
  contactoId  String?  @db.Uuid
  vehiculoId  String?  @db.Uuid
  contenido   String
  oculta      Boolean  @default(false)
  createdAt   DateTime @default(now()) @map("fecha_creacion")
  updatedAt   DateTime @updatedAt @map("fecha_modificacion")
  
  usuario     Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  contacto    Contacto? @relation(fields: [contactoId], references: [id], onDelete: SetNull)
  vehiculo    Vehiculo? @relation(fields: [vehiculoId], references: [id], onDelete: SetNull)
}

model Transaccion {
  id          String   @id @default(uuid()) @db.Uuid
  vehiculoId  String   @db.Uuid
  usuarioId   String   @db.Uuid
  contactoId  String?  @db.Uuid
  tipo        String
  notas       String?
  createdAt   DateTime @default(now()) @map("fecha_creacion")
  
  vehiculo    Vehiculo @relation(fields: [vehiculoId], references: [id], onDelete: Cascade)
  usuario     Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  contacto    Contacto? @relation(fields: [contactoId], references: [id], onDelete: SetNull)
}
*/