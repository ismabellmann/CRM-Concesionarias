-- PostgreSQL Schema for Vehicle Expenses (gastos_vehiculos)
-- This table stores all maintenance expenses for vehicles

CREATE TABLE IF NOT EXISTS gastos_vehiculos (
  id_gasto UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_vehiculo UUID NOT NULL REFERENCES vehiculos(id_vehiculo) ON DELETE CASCADE,
  id_usuario UUID NOT NULL REFERENCES usuarios(id),
  monto VARCHAR(20) NOT NULL,
  descripcion TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast lookups by vehicle
CREATE INDEX IF NOT EXISTS idx_gastos_vehiculo ON gastos_vehiculos(id_vehiculo);

-- Index for fast lookups by user
CREATE INDEX IF NOT EXISTS idx_gastos_usuario ON gastos_vehiculos(id_usuario);

-- Index for ordering by date
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos_vehiculos(fecha_creacion DESC);

-- Function to update fecha_modificacion automatically
CREATE OR REPLACE FUNCTION update_fecha_modificacion_gasto()
RETURNS TRIGGER AS $$
BEGIN
  NEW.fecha_modificacion = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update fecha_modificacion
DROP TRIGGER IF EXISTS trigger_update_gasto_modificacion ON gastos_vehiculos;
CREATE TRIGGER trigger_update_gasto_modificacion
  BEFORE UPDATE ON gastos_vehiculos
  FOR EACH ROW
  EXECUTE FUNCTION update_fecha_modificacion_gasto();

-- Comments for documentation
COMMENT ON TABLE gastos_vehiculos IS 'Almacena los gastos de mantenimiento de los vehículos (lavado, pulido, servicios,etc)';
COMMENT ON COLUMN gastos_vehiculos.id_gasto IS 'Identificador único del gasto';
COMMENT ON COLUMN gastos_vehiculos.id_vehiculo IS 'Foreign key hacia la tabla vehiculos';
COMMENT ON COLUMN gastos_vehiculos.id_usuario IS 'Foreign key hacia la tabla usuarios';
COMMENT ON COLUMN gastos_vehiculos.monto IS 'Monto del gasto';
COMMENT ON COLUMN gastos_vehiculos.descripcion IS 'Descripción del gasto (ej: Lavado integral, cambio de aceite, etc)';