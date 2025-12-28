Aplicación de Consulta de Libros - Open Library

Aplicación móvil desarrollada con Ionic y Angular para la consulta y gestión de libros utilizando la API pública de Open Library. La aplicación soporta funcionamiento offline mediante persistencia local con SQLite.

Descripción General

La aplicación permite explorar libros por géneros literarios, realizar búsquedas generales, consultar el detalle de un libro y gestionar listas personalizadas. Cuando existe conexión a internet, los datos se obtienen desde la API de Open Library. En ausencia de conexión, la aplicación utiliza la información almacenada localmente para permitir la lectura de datos sin conexión.

Decisiones Técnicas
Arquitectura

La aplicación está estructurada siguiendo una separación clara de responsabilidades:
-Consumo de API: El servicio BooksHttpService maneja las peticiones HTTP a la API pública de Open Library.
-Persistencia local: Los servicios SqliteService y BooksLocalService gestionan el almacenamiento local utilizando SQLite mediante @capacitor-community/sqlite.
-Lógica de negocio: El servicio BooksService coordina el acceso a datos desde la API o desde SQLite según el estado de conectividad.
-UI y navegación: Las páginas y componentes están orientados exclusivamente a la presentación y a la interacción del usuario.

Modo Offline

El modo offline se maneja de forma automática a través del servicio OfflineDatabaseService, el cual utiliza la API de Capacitor Network para detectar el estado real de conexión. La aplicación no requiere intervención manual del usuario para activar o desactivar el modo offline.
Cuando no existe conexión a internet, los datos se obtienen directamente desde la base de datos local y se informa al usuario mediante un banner visible en la interfaz.

Persistencia Offline

Los datos se almacenan en SQLite mediante tablas creadas dinámicamente al inicializar la aplicación. No se utiliza una base de datos precargada.
Las tablas principales son:
-books
-lists
-list_books

Los libros se almacenan localmente cuando:

-Se consulta un género literario.
-Se realiza una búsqueda general.
-Se visualiza el detalle de un libro.
La lectura de datos funciona sin conexión a internet, utilizando únicamente la información almacenada localmente.

Listas Personalizadas

Las listas personalizadas se almacenan localmente utilizando SQLite y están disponibles tanto con conexión a internet como en modo offline.
Esta funcionalidad está desacoplada del consumo de la API y garantiza que el usuario pueda gestionar sus listas en cualquier momento.
El usuario puede crear hasta 3 listas personalizadas.
-Editar los nombres de las listas.
-Eliminar listas.
-Eliminar libros dentro de una lista.
-Evitar libros duplicados dentro de una misma lista.

Manejo de Estados

La aplicación maneja los siguientes estados:
-Loading: Se muestra un indicador mientras se cargan datos desde la API o desde la base de datos local.
-Error: Se muestra un mensaje cuando ocurre un error en las peticiones HTTP, utilizando datos locales como alternativa cuando es posible.
-Sin conexión: Se informa al usuario cuando no hay conexión a internet y se cargan datos desde SQLite.
-Sin datos almacenados: Se muestra un mensaje cuando no existen datos disponibles en la base de datos local para la consulta realizada.

Instrucciones de Ejecución
Prerrequisitos
-Node.js (versión 18 o superior)
-npm
-Ionic CLI
-Java Development Kit (JDK) 17

Instalación de Ionic CLI:
-npm install -g @ionic/cli

Instalación

-Clonar el repositorio.
-Instalar dependencias (npm install).

Desarrollo

Para ejecutar la aplicación en modo desarrollo:
-ionic serve
La aplicación estará disponible en http://localhost:8100.

Construcción para Android

Para generar y ejecutar la aplicación en Android es necesario tener configurado Android Studio y Java Development Kit (JDK) 17.
Desde la raíz del proyecto ejecutar:
-npm run build --prod
-npx cap sync
-npx cap open android
El último comando abrirá el proyecto en Android Studio, desde donde se puede ejecutar la aplicación en un emulador o en un dispositivo físico conectado.

Limitaciones

Esta aplicación corresponde a una prueba técnica y su alcance está limitado a los requisitos definidos. No se implementaron funcionalidades adicionales como:
-Autenticación de usuarios.
-Sincronización de datos con un servidor propio.
-Compartir listas entre usuarios.
-Persistencia de preferencias de usuario más allá de las listas.
Los géneros literarios están definidos de forma estática en el código. La aplicación se enfoca en demostrar una correcta arquitectura, manejo de estado offline y persistencia local con SQLite.