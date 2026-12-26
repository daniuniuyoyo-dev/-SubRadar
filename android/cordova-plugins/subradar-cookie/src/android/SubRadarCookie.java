package com.subradar.cookie;

import android.webkit.CookieManager;
import org.apache.cordova.CallbackContext;
import org.apache.cordova.CordovaPlugin;
import org.json.JSONArray;
import org.json.JSONException;

public class SubRadarCookie extends CordovaPlugin {
    @Override
    public boolean execute(String action, JSONArray args, CallbackContext callbackContext) throws JSONException {
        if (!"getCookie".equals(action)) {
            return false;
        }
        String url = args.getString(0);
        CookieManager manager = CookieManager.getInstance();
        manager.setAcceptCookie(true);
        String cookie = manager.getCookie(url);
        callbackContext.success(cookie == null ? "" : cookie);
        return true;
    }
}
