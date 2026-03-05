module.exports = {
  apps: [
    {
      name: 'bemdito',  
      script: 'npm',      
      args: 'run dev',    
      cwd: 'C:/Projetos/bemdito', 
      interpreter: 'none',
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
     {
       name: 'Server-Index',
       script: 'index.js',
       cwd: 'C:/Projetos/bemdito/backend',
       watch: true,
     }
  ],
};