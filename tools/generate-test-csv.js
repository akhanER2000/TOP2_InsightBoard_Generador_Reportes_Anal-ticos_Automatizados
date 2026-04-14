// Test CSV Generator for InsightBoard
// Run: node tools/generate-test-csv.js

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'test-data');

try { mkdirSync(outDir, { recursive: true }); } catch {}

// === 1. datos_ventas.csv — 500 rows, clean data, with dates for trend ===
function generateVentas() {
  const headers = ['fecha', 'producto', 'categoria', 'region', 'unidades', 'precio_unitario', 'descuento', 'total_venta', 'vendedor', 'canal'];
  const productos = ['Laptop Pro', 'Monitor 27"', 'Teclado Mecánico', 'Mouse Inalámbrico', 'Webcam HD', 'Auriculares BT', 'Hub USB-C', 'SSD 1TB', 'RAM 16GB', 'Cargador 65W'];
  const categorias = { 'Laptop Pro': 'Computadores', 'Monitor 27"': 'Periféricos', 'Teclado Mecánico': 'Periféricos', 'Mouse Inalámbrico': 'Periféricos', 'Webcam HD': 'Periféricos', 'Auriculares BT': 'Audio', 'Hub USB-C': 'Accesorios', 'SSD 1TB': 'Almacenamiento', 'RAM 16GB': 'Componentes', 'Cargador 65W': 'Accesorios' };
  const regiones = ['Norte', 'Sur', 'Centro', 'Oriente', 'Occidente'];
  const vendedores = ['Ana García', 'Carlos López', 'María Rodríguez', 'Pedro Martínez', 'Laura Sánchez', 'Diego Fernández', 'Sofía Torres', 'Andrés Ramírez'];
  const canales = ['Online', 'Tienda Física', 'Mayorista', 'Corporativo'];
  const precios = { 'Laptop Pro': 899990, 'Monitor 27"': 349990, 'Teclado Mecánico': 79990, 'Mouse Inalámbrico': 29990, 'Webcam HD': 49990, 'Auriculares BT': 59990, 'Hub USB-C': 24990, 'SSD 1TB': 89990, 'RAM 16GB': 69990, 'Cargador 65W': 19990 };

  const rows = [headers.join(',')];
  const startDate = new Date('2024-01-01');

  for (let i = 0; i < 500; i++) {
    const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000 * (365 / 500));
    const producto = productos[Math.floor(Math.random() * productos.length)];
    const region = regiones[Math.floor(Math.random() * regiones.length)];
    const unidades = Math.floor(Math.random() * 20) + 1;
    const precio = precios[producto];
    const descuento = Math.random() < 0.3 ? Math.floor(Math.random() * 20) + 5 : 0;
    // Trend: increase sales slightly over time
    const trendMultiplier = 1 + (i / 500) * 0.4;
    const total = Math.round(unidades * precio * (1 - descuento / 100) * trendMultiplier);
    const vendedor = vendedores[Math.floor(Math.random() * vendedores.length)];
    const canal = canales[Math.floor(Math.random() * canales.length)];

    rows.push(`${date.toISOString().split('T')[0]},${producto},${categorias[producto]},${region},${unidades},${precio},${descuento},${total},${vendedor},${canal}`);
  }

  writeFileSync(join(outDir, 'datos_ventas.csv'), rows.join('\n'), 'utf-8');
  console.log('✅ datos_ventas.csv — 500 rows, clean data with temporal trend');
}

// === 2. datos_encuesta.csv — 200 rows, mixed types, some nulls ===
function generateEncuesta() {
  const headers = ['id_respuesta', 'edad', 'genero', 'nivel_educacion', 'salario_mensual', 'satisfaccion_laboral', 'horas_trabajo_semanal', 'usa_transporte_publico', 'calificacion_servicio', 'comentario', 'ciudad'];
  const generos = ['Masculino', 'Femenino', 'No binario', 'Prefiero no decir'];
  const educacion = ['Básica', 'Media', 'Técnica', 'Universitaria', 'Postgrado'];
  const ciudades = ['Santiago', 'Valparaíso', 'Concepción', 'Temuco', 'Antofagasta', 'La Serena', 'Rancagua', 'Puerto Montt'];
  const comentarios = ['Excelente servicio', 'Podría mejorar', 'Regular', 'Muy satisfecho', 'Sin comentarios', 'Necesita más opciones', 'Buen trabajo', 'Lento pero funcional'];

  const rows = [headers.join(',')];

  for (let i = 0; i < 200; i++) {
    const edad = Math.random() < 0.05 ? '' : Math.floor(Math.random() * 50) + 18;
    const genero = Math.random() < 0.03 ? '' : generos[Math.floor(Math.random() * generos.length)];
    const edu = educacion[Math.floor(Math.random() * educacion.length)];
    const salario = Math.random() < 0.1 ? '' : Math.floor(Math.random() * 2500000) + 400000;
    const satisfaccion = Math.random() < 0.07 ? '' : Math.floor(Math.random() * 10) + 1;
    const horas = Math.random() < 0.04 ? '' : Math.floor(Math.random() * 30) + 25;
    const transporte = Math.random() < 0.06 ? '' : (Math.random() > 0.5 ? 'Sí' : 'No');
    const calificacion = Math.random() < 0.08 ? '' : (Math.random() * 5).toFixed(1);
    const comentario = Math.random() < 0.15 ? '' : comentarios[Math.floor(Math.random() * comentarios.length)];
    const ciudad = ciudades[Math.floor(Math.random() * ciudades.length)];

    rows.push(`${i + 1},${edad},${genero},${edu},${salario},${satisfaccion},${horas},${transporte},${calificacion},"${comentario}",${ciudad}`);
  }

  writeFileSync(join(outDir, 'datos_encuesta.csv'), rows.join('\n'), 'utf-8');
  console.log('✅ datos_encuesta.csv — 200 rows, mixed types, ~5-15% nulls');
}

// === 3. datos_problematicos.csv — 150 rows, duplicate headers, 90% nulls, PII, mixed types ===
function generateProblematicos() {
  // Deliberately duplicate headers: 'nombre' appears twice
  const headers = ['id', 'nombre', 'nombre', 'email_contacto', 'telefono', 'rut', 'monto', 'columna_casi_vacia', 'valor_mixto', 'fecha_registro'];
  const nombres = ['Juan Pérez', 'María González', 'Carlos Muñoz', 'Ana Silva', 'Pedro Rojas', 'Laura Vargas', 'Diego Soto', 'Sofía Reyes'];
  const apellidos = ['López', 'Torres', 'Ramírez', 'Fernández', 'Morales', 'Castillo', 'Herrera', 'Guzmán'];
  const dominios = ['gmail.com', 'yahoo.com', 'hotmail.com', 'empresa.cl', 'outlook.com'];

  const rows = [headers.join(',')];

  for (let i = 0; i < 150; i++) {
    const nombre1 = nombres[Math.floor(Math.random() * nombres.length)];
    const nombre2 = apellidos[Math.floor(Math.random() * apellidos.length)];

    // PII: Emails exposed
    const email = `${nombre1.toLowerCase().replace(' ', '.')}${i}@${dominios[Math.floor(Math.random() * dominios.length)]}`;

    // PII: Phone numbers exposed
    const telefono = `+569${Math.floor(Math.random() * 90000000 + 10000000)}`;

    // PII: RUT exposed
    const rutBase = Math.floor(Math.random() * 20000000) + 5000000;
    const rut = `${rutBase}-${Math.floor(Math.random() * 10)}`;

    const monto = Math.floor(Math.random() * 1000000) + 10000;

    // 90% null column
    const casiVacia = Math.random() < 0.9 ? '' : `dato_${i}`;

    // Mixed type column: sometimes number, sometimes string, sometimes date
    let valorMixto;
    const rand = Math.random();
    if (rand < 0.33) {
      valorMixto = Math.floor(Math.random() * 1000);
    } else if (rand < 0.66) {
      valorMixto = `texto_${i}`;
    } else {
      valorMixto = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0];
    }

    const fecha = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0];

    rows.push(`${i + 1},${nombre1},${nombre2},${email},${telefono},${rut},${monto},${casiVacia},${valorMixto},${fecha}`);
  }

  writeFileSync(join(outDir, 'datos_problematicos.csv'), rows.join('\n'), 'utf-8');
  console.log('✅ datos_problematicos.csv — 150 rows, duplicate headers, 90% null column, PII (email+phone+RUT), mixed types');
}

generateVentas();
generateEncuesta();
generateProblematicos();
console.log(`\n📁 Test files saved to: ${outDir}`);
