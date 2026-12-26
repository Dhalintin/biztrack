const config = {
 poweredByHeader:false,
 devIndicators:false,
 distDir:process.env.BIZTRACK_BUILD_DIR||(process.env.NODE_ENV==='development'?'.next-dev':'.next'),
 output:'standalone',
 outputFileTracingIncludes:{'/api/cashbook/export':['./assets/cash-book-template.xlsx']},
 outputFileTracingExcludes:{'/*':['./.data/**/*','./.npm-cache/**/*','./.qa/**/*','./tests/**/*']},
 async headers(){return [{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'DENY'}]},{source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache'}]}]}
};
export default config;
