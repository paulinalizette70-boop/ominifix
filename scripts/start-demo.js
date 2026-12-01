'use strict';
process.env.OMNIFIX_DEMO='1';
const {appFactory}=require('../server');
const app=appFactory();const port=Number(process.env.PORT||3000);
app.server.listen(port,()=>console.log(`Omnifix (demo) disponible en http://localhost:${port}`));
