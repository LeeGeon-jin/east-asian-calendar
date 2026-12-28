package io.github.leegeonjin.eastasiancalendar;

import android.os.Bundle;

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
    }
}
