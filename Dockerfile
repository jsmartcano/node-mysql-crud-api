# 1. Usar una imagen base oficial de Node.js desde Docker Hub
FROM node:18

# 2. Crear el directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# 3. Copiar los archivos de definición de dependencias
COPY package*.json ./

# 4. Copiar todo el código del repositorio al contenedor
COPY . .

# 5. Instalar las dependencias (esto también genera Prisma via postinstall)
RUN npm install

# 6. Informar que el contenedor usará el puerto 3000
EXPOSE 3000

# 7. Comando para arrancar tu servidor Node.js con reintentos
CMD ["sh", "-c", "for i in 1 2 3 4 5; do npx prisma db push --skip-generate 2>/dev/null && break || (echo \"Reintentando... ($i/5)\" && sleep 5); done && node server.mjs"]