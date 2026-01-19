import express from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from './controllers/userController.mjs';
import prisma from './services/userService.mjs';

const app = express();
app.use(express.json());

// Ruta simple para probar que el servidor funciona
app.get('/', (req, res) => {
  res.send('API funcionando correctamente en el contenedor.');
});

// CRUD ENDPOINTS - Rutas
app.get('/users', getAllUsers);
app.get('/users/:id', getUserById);
app.post('/users', createUser);
app.put('/users/:id', updateUser);
app.delete('/users/:id', deleteUser);

// Iniciar el servidor en el puerto 3000
const PORT = 3000;

async function main() {
  try {
    // Verificar conexión a la base de datos
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Conexión exitosa a la base de datos con Prisma');

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Error de conexión a la base de datos:', err.message);
    process.exit(1);
  }
}

main();