module.exports = {
  getCookie: function (url, success, error) {
    cordova.exec(success, error, 'SubRadarCookie', 'getCookie', [url]);
  },
};
