import { UserService } from '../services/userService.mjs';

export const getAllUsers = async (req, res) => {
  try {
    const users = await UserService.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error('❌ Error obteniendo usuarios:', err.message);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await UserService.getUserById(id);

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (err) {
    console.error('❌ Error obteniendo usuario:', err.message);
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'name y email son requeridos' });
    }

    const user = await UserService.createUser({ name, email, phone });
    res.status(201).json(user);
  } catch (err) {
    console.error('❌ Error creando usuario:', err.code, err.message);
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'El email ya existe' });
    }
    res.status(500).json({ error: `Error al crear usuario: ${err.message}` });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    // Verificar que el usuario existe
    const user = await UserService.getUserById(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    if (!name && !email && phone === undefined) {
      return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
    }

    const updated = await UserService.updateUser(id, { name, email, phone });
    res.json(updated);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'El email ya existe' });
    }
    console.error('❌ Error actualizando usuario:', err.message);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el usuario existe
    const user = await UserService.getUserById(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    await UserService.deleteUser(id);
    res.status(204).send();
  } catch (err) {
    console.error('❌ Error eliminando usuario:', err.message);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
};
