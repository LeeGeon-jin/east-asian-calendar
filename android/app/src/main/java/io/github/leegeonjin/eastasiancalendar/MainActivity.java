package io.github.leegeonjin.eastasiancalendar;

import android.app.AlertDialog;
import android.content.pm.PackageInfo;
import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(EastAsianCalendarPlugin.class);
        super.onCreate(savedInstanceState);
        // Capacitor's SystemBars plugin then hands the insets to the page or pads the window.
        EdgeToEdge.enable(this);
        if (!getBridge().isMinimumWebViewInstalled()) warnOutdatedWebView();
    }

    private void warnOutdatedWebView() {
        PackageInfo webView = WebView.getCurrentWebViewPackage();
        if (webView == null || webView.applicationInfo == null) return;
        CharSequence name = webView.applicationInfo.loadLabel(getPackageManager());
        new AlertDialog.Builder(this)
            .setMessage(getString(R.string.webview_outdated, name))
            .setPositiveButton(android.R.string.ok, null)
            .show();
    }
}
