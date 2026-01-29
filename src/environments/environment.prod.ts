import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,

  // apiUrl: 'http://localhost:3030/',

  // apiUrl: 'http://www.smarttagtogo.tg:4040/',
  // testUrl:'http://localhost:3030/',
  //apiUrl: 'http://124.43.213.138:3030/',
  //testUrl: 'http://124.43.213.138:3030/',

  //apiUrl: 'http://10.10.10.4:3030/',
  //testUrl: 'http://10.10.10.4:3030/',

   // apiUrl: 'http://kms.star.lk:3030/',
  //testUrl: 'http://kms.star.lk:3030/',


  apiUrl: 'http://kms.star.lk:8080/',
  testUrl: 'https://kms.star.lk:8443/',

  

  videoUrls:{vimeo1:'https://vimeo.com/',vimeo2:'https://player.vimeo.com/video/'},




  logLevel: NgxLoggerLevel.OFF,
  serverLogLevel: NgxLoggerLevel.ERROR
};
