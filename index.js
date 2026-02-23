const app = require('./src/app');




app.listen(3000, () => {
    console.log('Сервер готов к работе!');
    console.log('Доступные маршруты:');
    console.log('  GET    /soldiers');
    console.log('  GET    /soldiers/:id');
    console.log('  POST   /soldiers');
    console.log('  PUT    /soldiers/:id');
    console.log('  PATCH  /soldiers/:id');
    console.log('  DELETE /soldiers/:id');
    console.log('  GET    /weapons');
    console.log('  GET    /weapons/:id');
    console.log('  POST   /weapons');
    console.log('  PUT    /weapons/:id');
    console.log('  PATCH  /weapons/:id');
    console.log('  DELETE /weapons/:id');
    console.log('═══════════════════════════════════════════');
});