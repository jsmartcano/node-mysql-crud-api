import test from 'node:test';
import assert from 'node:assert';

// Tests para validar los endpoints de la API REST

const API_URL = 'http://localhost:3000';

// Helper para generar email único
function uniqueEmail(prefix = 'test') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(7)}@example.com`;
}

// Helper para hacer requests HTTP con reintentos
async function apiRequest(method, path, body = null, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
      };
      
      if (body) {
        options.body = JSON.stringify(body);
      }
      
      const response = await fetch(`${API_URL}${path}`, options);
      const contentType = response.headers.get('content-type');
      
      if (response.status === 204) {
        return { status: response.status, data: null };
      }
      
      const data = contentType?.includes('application/json') 
        ? await response.json() 
        : await response.text();
      
      return { status: response.status, data };
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(res => setTimeout(res, 500));
    }
  }
}

test('GET / - Servidor funcionando', async (t) => {
  // Esperar a que Prisma esté completamente listo
  await new Promise(res => setTimeout(res, 2000));
  
  const { status, data } = await apiRequest('GET', '/');
  
  assert.strictEqual(status, 200, 'Status debe ser 200');
  assert.ok(data.includes('API funcionando'), 'Mensaje del servidor correcto');
});

test('POST /users - Crear nuevo usuario', async (t) => {
  const testData = {
    name: 'Test User',
    email: `hardcoded-${Date.now()}@test.com`,
    phone: '1234567890'
  };
  
  const response = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testData)
  });
  
  const data = await response.json();
  const status = response.status;
  
  if (status !== 201) {
    throw new Error(`Status ${status}: ${JSON.stringify(data)}`);
  }
  
  assert.ok(data.id, 'Usuario debe tener ID');
  assert.strictEqual(data.name, 'Test User', 'Nombre correcto');
  assert.strictEqual(data.phone, '1234567890', 'Teléfono correcto');
});

test('GET /users - Obtener todos los usuarios', async (t) => {
  // Crear un usuario
  const createResponse = await apiRequest('POST', '/users', {
    name: 'List Test',
    email: uniqueEmail('list'),
    phone: '9999999999'
  });
  
  const userId = createResponse.data.id;
  
  // Obtener lista
  const { status, data } = await apiRequest('GET', '/users');
  
  assert.strictEqual(status, 200, 'Status debe ser 200');
  assert.ok(Array.isArray(data), 'Respuesta debe ser un array');
  assert.ok(data.length > 0, 'Lista debe contener usuarios');
  
  // Limpiar
  await apiRequest('DELETE', `/users/${userId}`);
});

test('GET /users/:id - Obtener usuario por ID', async (t) => {
  // Crear un usuario
  const createResponse = await apiRequest('POST', '/users', {
    name: 'Get Test',
    email: uniqueEmail('get'),
    phone: '8888888888'
  });
  
  const userId = createResponse.data.id;
  
  // Obtener por ID
  const { status, data } = await apiRequest('GET', `/users/${userId}`);
  
  assert.strictEqual(status, 200, 'Status debe ser 200');
  assert.strictEqual(data.id, userId, 'ID debe coincidir');
  assert.strictEqual(data.name, 'Get Test', 'Nombre debe coincidir');
  
  // Limpiar
  await apiRequest('DELETE', `/users/${userId}`);
});

test('GET /users/:id - Usuario no encontrado', async (t) => {
  const { status } = await apiRequest('GET', '/users/99999');
  
  assert.strictEqual(status, 404, 'Status debe ser 404');
});

test('PUT /users/:id - Actualizar usuario', async (t) => {
  // Crear un usuario
  const createResponse = await apiRequest('POST', '/users', {
    name: 'Update Original',
    email: uniqueEmail('update'),
    phone: '7777777777'
  });
  
  const userId = createResponse.data.id;
  
  // Actualizar
  const { status, data } = await apiRequest('PUT', `/users/${userId}`, {
    name: 'Updated Name',
    phone: '6666666666'
  });
  
  assert.strictEqual(status, 200, 'Status debe ser 200');
  assert.strictEqual(data.name, 'Updated Name', 'Nombre actualizado');
  assert.strictEqual(data.phone, '6666666666', 'Teléfono actualizado');
  
  // Limpiar
  await apiRequest('DELETE', `/users/${userId}`);
});

test('PUT /users/:id - Usuario no encontrado', async (t) => {
  const { status } = await apiRequest('PUT', '/users/99999', {
    name: 'Non-existent'
  });
  
  assert.strictEqual(status, 404, 'Status debe ser 404');
});

test('DELETE /users/:id - Eliminar usuario', async (t) => {
  // Crear un usuario
  const createResponse = await apiRequest('POST', '/users', {
    name: 'Delete Test',
    email: uniqueEmail('delete'),
    phone: '5555555555'
  });
  
  const userId = createResponse.data.id;
  
  // Eliminar
  const deleteResponse = await apiRequest('DELETE', `/users/${userId}`);
  assert.strictEqual(deleteResponse.status, 204, 'Status debe ser 204');
  
  // Verificar que se eliminó
  const { status: getStatus } = await apiRequest('GET', `/users/${userId}`);
  assert.strictEqual(getStatus, 404, 'Usuario debe no existir');
});

test('DELETE /users/:id - Usuario no encontrado', async (t) => {
  const { status } = await apiRequest('DELETE', '/users/99999');
  
  assert.strictEqual(status, 404, 'Status debe ser 404');
});

test('POST /users - Validación: falta name', async (t) => {
  const { status, data } = await apiRequest('POST', '/users', {
    email: uniqueEmail('noname')
  });
  
  assert.strictEqual(status, 400, 'Status debe ser 400');
  assert.ok(data.error, 'Debe retornar error');
});

test('POST /users - Validación: falta email', async (t) => {
  const { status, data } = await apiRequest('POST', '/users', {
    name: 'No Email'
  });
  
  assert.strictEqual(status, 400, 'Status debe ser 400');
  assert.ok(data.error, 'Debe retornar error');
});