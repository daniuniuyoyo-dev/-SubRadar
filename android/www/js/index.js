(function () {
  var frame = document.getElementById('appFrame');
  var loading = document.getElementById('loading');
  var loadingText = document.getElementById('loadingText');
  var loginBrowser = null;
  var loginSent = false;
  var loginTimer = null;

  function showError(message) {
    loadingText.textContent = message;
    loading.style.display = 'flex';
  }

  function sendCookieToPage(cookie) {
    if (!frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: 'subradar-cookie', cookie: cookie || '' }, '*');
  }

  function sendCookieFailure(message) {
    if (!frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: 'subradar-cookie-failed', message: message || '未获取到快手 Cookie' }, '*');
  }

  function hasKuaishouSession(cookie) {
    return /(?:^|;\s*)kuaishou\.server\.web_st=/.test(cookie || '');
  }

  function readCookie(callback) {
    if (typeof SubRadarCookie === 'undefined') {
      callback('');
      return;
    }
    SubRadarCookie.getCookie(
      'https://www.kuaishou.com/',
      function (cookie) {
        callback(cookie || '');
      },
      function () {
        callback('');
      }
    );
  }

  function finishLogin(cookie, browser) {
    if (loginSent) return;
    loginSent = true;
    if (loginTimer) {
      clearInterval(loginTimer);
      loginTimer = null;
    }
    sendCookieToPage(cookie);
    if (browser && typeof browser.close === 'function') {
      browser.close();
    }
    loginBrowser = null;
  }

  function openKuaishouLogin() {
    if (loginBrowser) {
      if (typeof loginBrowser.show === 'function') loginBrowser.show();
      return;
    }

    loginSent = false;
    loginBrowser = cordova.InAppBrowser.open(
      'https://www.kuaishou.com/',
      '_blank',
      'location=yes,zoom=no'
    );

    loginTimer = setInterval(function () {
      readCookie(function (cookie) {
        if (hasKuaishouSession(cookie)) {
          finishLogin(cookie, loginBrowser);
        }
      });
    }, 1500);

    loginBrowser.addEventListener('exit', function () {
      if (loginSent) return;
      if (loginTimer) {
        clearInterval(loginTimer);
        loginTimer = null;
      }
      readCookie(function (cookie) {
        if (loginSent) return;
        if (hasKuaishouSession(cookie)) {
          finishLogin(cookie, null);
        } else {
          loginSent = true;
          sendCookieFailure('没有读到快手登录 Cookie，请重新扫码登录');
          loginBrowser = null;
        }
      });
    });
  }

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'subradar-login-kuaishou') {
      openKuaishouLogin();
    }
  });

  document.addEventListener(
    'deviceready',
    function () {
      if (typeof nodejs === 'undefined') {
        showError('Node.js Mobile 插件未加载');
        return;
      }

      nodejs.channel.on('started', function () {
        loading.style.display = 'none';
        frame.classList.add('ready');
        frame.src = 'http://127.0.0.1:4317/?app=1';
      });

      nodejs.channel.on('startup-error', function (message) {
        showError('本地服务启动失败：' + (message || '未知错误'));
      });

      nodejs.start('main.js', function (err) {
        if (err) {
          showError('Node 启动失败：' + String(err));
        }
      });
    },
    false
  );
})();
